import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Martini,
  GlassWater,
  Wine,
  ListChecks,
  Shuffle,
  Search,
  Library,
  X,
  RotateCcw,
} from "lucide-react";

import { COCKTAILS, SPIRITS } from "@/features/cocktails/data";
import { buildQuestion, poolForFilters } from "@/features/cocktails/engine";
import { loadState, recordAnswer, resetProgress, saveState } from "@/features/cocktails/storage";
import type {
  BaseSpirit,
  Cocktail,
  CocktailDrillState,
  Question,
  QuizMode,
} from "@/features/cocktails/types";

export const Route = createFileRoute("/cocktails")({
  head: () => ({
    meta: [
      { title: "Cocktail Drill" },
      {
        name: "description",
        content: "Mobile flashcard drills for learning restaurant cocktails.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CocktailDrillApp,
});

const ROUND_LENGTH = 10;

const MODES: { id: QuizMode; label: string; hint: string; icon: typeof Martini }[] = [
  { id: "spirit", label: "Name → Spirit", hint: "Guess the base spirit", icon: Martini },
  {
    id: "ingredients",
    label: "Name → Ingredients",
    hint: "Pick the right build",
    icon: ListChecks,
  },
  { id: "flavor-fit", label: "Guest Request", hint: "Does this drink fit the ask?", icon: Shuffle },
  {
    id: "ingredient-lookup",
    label: "Ingredient Lookup",
    hint: "Which drinks use it?",
    icon: Search,
  },
];

type Screen =
  | { name: "home" }
  | { name: "quiz"; mode: QuizMode }
  | { name: "round-end"; mode: QuizMode; score: number; missed: string[] }
  | { name: "browse" };

function spiritLabel(s: BaseSpirit) {
  return SPIRITS.find((x) => x.id === s)?.label ?? s;
}

function FlavorBadge({ tag }: { tag: string }) {
  return (
    <span className="inline-block rounded-full bg-zinc-800 px-2.5 py-1 text-[11px] font-medium capitalize text-amber-200">
      {tag}
    </span>
  );
}

function SpiritChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active ? "bg-amber-400 text-zinc-950" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
      }`}
    >
      {children}
    </button>
  );
}

function SpiritFilterRow({
  filters,
  onChange,
}: {
  filters: BaseSpirit[];
  onChange: (next: BaseSpirit[]) => void;
}) {
  const allSelected = filters.length === SPIRITS.length;
  return (
    <div className="flex flex-wrap gap-2">
      <SpiritChip active={allSelected} onClick={() => onChange(SPIRITS.map((s) => s.id))}>
        All
      </SpiritChip>
      {SPIRITS.map((s) => {
        const active = filters.includes(s.id);
        return (
          <SpiritChip
            key={s.id}
            active={active}
            onClick={() => {
              if (active) {
                const next = filters.filter((f) => f !== s.id);
                onChange(next.length > 0 ? next : SPIRITS.map((x) => x.id));
              } else {
                onChange([...filters, s.id]);
              }
            }}
          >
            {s.label}
          </SpiritChip>
        );
      })}
    </div>
  );
}

function CocktailDrillApp() {
  const [state, setState] = useState<CocktailDrillState>(() => loadState());
  const [screen, setScreen] = useState<Screen>({ name: "home" });

  useEffect(() => {
    saveState(state);
  }, [state]);

  const weakest = useMemo(() => {
    return COCKTAILS.map((c) => ({ cocktail: c, stat: state.stats[c.id] }))
      .filter((x) => x.stat && x.stat.seen >= 3)
      .sort((a, b) => b.stat!.wrong / b.stat!.seen - a.stat!.wrong / a.stat!.seen)
      .slice(0, 5);
  }, [state.stats]);

  const totalSeen = useMemo(
    () => Object.values(state.stats).reduce((sum, s) => sum + s.seen, 0),
    [state.stats],
  );
  const totalWrong = useMemo(
    () => Object.values(state.stats).reduce((sum, s) => sum + s.wrong, 0),
    [state.stats],
  );
  const accuracy = totalSeen > 0 ? Math.round(((totalSeen - totalWrong) / totalSeen) * 100) : null;

  function handleReset() {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Reset all progress? This can't be undone.")
    ) {
      return;
    }
    setState(resetProgress());
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {screen.name === "home" && (
        <HomeScreen
          filters={state.filters}
          onFiltersChange={(filters) => setState((s) => ({ ...s, filters }))}
          onStart={(mode) => setScreen({ name: "quiz", mode })}
          onBrowse={() => setScreen({ name: "browse" })}
          onReset={handleReset}
          weakest={weakest}
          accuracy={accuracy}
          sessionsCompleted={state.sessionsCompleted}
        />
      )}

      {screen.name === "quiz" && (
        <QuizScreen
          mode={screen.mode}
          filters={state.filters}
          stats={state.stats}
          onAnswer={(cocktailId, correct) =>
            setState((s) => ({ ...s, stats: recordAnswer(s.stats, cocktailId, correct) }))
          }
          onExit={() => setScreen({ name: "home" })}
          onRoundEnd={(score, missed) => {
            setState((s) => ({ ...s, sessionsCompleted: s.sessionsCompleted + 1 }));
            setScreen({ name: "round-end", mode: screen.mode, score, missed });
          }}
        />
      )}

      {screen.name === "round-end" && (
        <RoundEndScreen
          score={screen.score}
          missed={screen.missed}
          onContinue={() => setScreen({ name: "quiz", mode: screen.mode })}
          onHome={() => setScreen({ name: "home" })}
        />
      )}

      {screen.name === "browse" && (
        <BrowseScreen
          filters={state.filters}
          onFiltersChange={(filters) => setState((s) => ({ ...s, filters }))}
          onExit={() => setScreen({ name: "home" })}
        />
      )}
    </div>
  );
}

function HomeScreen({
  filters,
  onFiltersChange,
  onStart,
  onBrowse,
  onReset,
  weakest,
  accuracy,
  sessionsCompleted,
}: {
  filters: BaseSpirit[];
  onFiltersChange: (f: BaseSpirit[]) => void;
  onStart: (mode: QuizMode) => void;
  onBrowse: () => void;
  onReset: () => void;
  weakest: { cocktail: Cocktail; stat: { seen: number; wrong: number } | undefined }[];
  accuracy: number | null;
  sessionsCompleted: number;
}) {
  return (
    <div className="mx-auto max-w-md px-5 pb-16 pt-10">
      <div className="flex items-center gap-2.5 mb-1">
        <Martini className="size-7 text-amber-400" />
        <h1 className="font-serif text-2xl font-bold tracking-tight text-white">Cocktail Drill</h1>
      </div>
      <p className="text-sm text-zinc-400 mb-6">Quick flashcard drills for behind the bar.</p>

      <section className="mb-7">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
          Filter by spirit
        </h2>
        <SpiritFilterRow filters={filters} onChange={onFiltersChange} />
      </section>

      <section className="mb-7 grid grid-cols-1 gap-3">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => onStart(m.id)}
            className="flex items-center gap-4 rounded-2xl bg-zinc-900 border border-zinc-800 px-4 py-4 text-left hover:border-amber-400/50 hover:bg-zinc-900/70 transition-colors active:scale-[0.99]"
          >
            <m.icon className="size-6 text-amber-400 shrink-0" />
            <div>
              <div className="font-semibold text-white">{m.label}</div>
              <div className="text-xs text-zinc-400">{m.hint}</div>
            </div>
          </button>
        ))}
      </section>

      <button
        onClick={onBrowse}
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-zinc-800 px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-900 transition-colors mb-8"
      >
        <Library className="size-4" />
        Browse all drinks
      </button>

      <section className="rounded-2xl bg-zinc-900/60 border border-zinc-800 px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Your progress
          </h2>
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-red-400 transition-colors"
          >
            <RotateCcw className="size-3" /> Reset
          </button>
        </div>
        <div className="flex gap-6 mb-3">
          <div>
            <div className="text-lg font-bold text-white">{sessionsCompleted}</div>
            <div className="text-[11px] text-zinc-500">rounds done</div>
          </div>
          <div>
            <div className="text-lg font-bold text-white">
              {accuracy === null ? "—" : `${accuracy}%`}
            </div>
            <div className="text-[11px] text-zinc-500">accuracy</div>
          </div>
        </div>
        {weakest.length > 0 && (
          <div>
            <div className="text-[11px] text-zinc-500 mb-1.5">Needs work</div>
            <div className="flex flex-wrap gap-1.5">
              {weakest.map(({ cocktail }) => (
                <span
                  key={cocktail.id}
                  className="rounded-full bg-red-500/10 text-red-300 px-2.5 py-1 text-[11px] font-medium"
                >
                  {cocktail.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function QuizScreen({
  mode,
  filters,
  stats,
  onAnswer,
  onExit,
  onRoundEnd,
}: {
  mode: QuizMode;
  filters: BaseSpirit[];
  stats: CocktailDrillState["stats"];
  onAnswer: (cocktailId: string, correct: boolean) => void;
  onExit: () => void;
  onRoundEnd: (score: number, missed: string[]) => void;
}) {
  const pool = useMemo(() => poolForFilters(filters), [filters]);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const [question, setQuestion] = useState<Question>(() =>
    buildQuestion(mode, pool, statsRef.current),
  );
  const [answered, setAnswered] = useState<{ correct: boolean; chosen?: string } | null>(null);
  const [count, setCount] = useState(1);
  const scoreRef = useRef(0);
  const missedRef = useRef<string[]>([]);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    };
  }, []);

  function submit(correct: boolean, cocktailName: string, chosen?: string) {
    if (answered) return;
    setAnswered({ correct, chosen });
    onAnswer(question.cocktailId, correct);
    if (correct) {
      scoreRef.current += 1;
    } else {
      missedRef.current = [...missedRef.current, cocktailName];
    }
    advanceTimer.current = setTimeout(() => advance(), 1100);
  }

  function advance() {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    if (count >= ROUND_LENGTH) {
      onRoundEnd(scoreRef.current, missedRef.current);
      return;
    }
    setCount((c) => c + 1);
    setQuestion(buildQuestion(mode, pool, statsRef.current));
    setAnswered(null);
  }

  const modeMeta = MODES.find((m) => m.id === mode)!;

  return (
    <div className="mx-auto max-w-md px-5 pb-16 pt-6 min-h-screen flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onExit}
          className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="size-5" />
        </button>
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          {modeMeta.label}
        </div>
        <div className="text-sm font-medium text-zinc-300 tabular-nums">
          {count}/{ROUND_LENGTH}
        </div>
      </div>

      <div className="flex-1">
        <QuestionCard question={question} answered={answered} onSubmit={submit} />
      </div>

      {answered && (
        <button
          onClick={() => advance()}
          className="mt-6 w-full rounded-2xl bg-amber-400 text-zinc-950 font-semibold py-3.5 hover:bg-amber-300 transition-colors"
        >
          {count >= ROUND_LENGTH ? "See results" : "Next"}
        </button>
      )}
    </div>
  );
}

function QuestionCard({
  question,
  answered,
  onSubmit,
}: {
  question: Question;
  answered: { correct: boolean; chosen?: string } | null;
  onSubmit: (correct: boolean, cocktailName: string, chosen?: string) => void;
}) {
  const cocktail = COCKTAILS.find((c) => c.id === question.cocktailId)!;

  if (question.kind === "spirit") {
    return (
      <div key={question.cocktailId + question.prompt}>
        <p className="text-lg font-serif text-white mb-6 leading-snug">{question.prompt}</p>
        <div className="grid grid-cols-1 gap-2.5">
          {question.options.map((opt) => {
            const isCorrect = opt === question.correct;
            const isChosen = answered?.chosen === opt;
            return (
              <button
                key={opt}
                disabled={!!answered}
                onClick={() => onSubmit(opt === question.correct, cocktail.name, opt)}
                className={optionClass(answered, isCorrect, isChosen)}
              >
                {spiritLabel(opt)}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (question.kind === "ingredients") {
    return (
      <div key={question.cocktailId + question.prompt}>
        <p className="text-lg font-serif text-white mb-6 leading-snug">{question.prompt}</p>
        <div className="grid grid-cols-1 gap-2.5">
          {question.options.map((opt, i) => {
            const isCorrect = i === question.correctIndex;
            const isChosen = answered?.chosen === opt;
            return (
              <button
                key={opt}
                disabled={!!answered}
                onClick={() => onSubmit(i === question.correctIndex, cocktail.name, opt)}
                className={optionClass(answered, isCorrect, isChosen, "text-sm")}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (question.kind === "flavor-fit") {
    return (
      <div key={question.cocktailId + question.scenario}>
        <p className="text-base text-zinc-300 leading-relaxed mb-5">{question.scenario}</p>
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 px-5 py-6 text-center mb-6">
          <div className="text-2xl font-serif font-bold text-white">{question.candidateName}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            disabled={!!answered}
            onClick={() => onSubmit(question.correct === true, question.candidateName, "yes")}
            className={yesNoClass(answered, question.correct === true, answered?.chosen === "yes")}
          >
            Fits ✅
          </button>
          <button
            disabled={!!answered}
            onClick={() => onSubmit(question.correct === false, question.candidateName, "no")}
            className={yesNoClass(answered, question.correct === false, answered?.chosen === "no")}
          >
            Doesn't fit 🚫
          </button>
        </div>
        {answered && <p className="mt-4 text-sm text-zinc-400 text-center">{question.explain}</p>}
      </div>
    );
  }

  // ingredient-lookup
  return (
    <div key={question.cocktailId + question.ingredient}>
      <p className="text-base text-zinc-300 leading-relaxed mb-5">
        Does the <span className="font-semibold text-amber-300">{question.candidateName}</span> use{" "}
        <span className="font-semibold text-white">{question.ingredient}</span>?
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          disabled={!!answered}
          onClick={() => onSubmit(question.correct === true, question.candidateName, "yes")}
          className={yesNoClass(answered, question.correct === true, answered?.chosen === "yes")}
        >
          Yes ✅
        </button>
        <button
          disabled={!!answered}
          onClick={() => onSubmit(question.correct === false, question.candidateName, "no")}
          className={yesNoClass(answered, question.correct === false, answered?.chosen === "no")}
        >
          No 🚫
        </button>
      </div>
      {answered && <p className="mt-4 text-sm text-zinc-400 text-center">{question.explain}</p>}
    </div>
  );
}

function optionClass(
  answered: { correct: boolean; chosen?: string } | null,
  isCorrect: boolean,
  isChosen: boolean,
  extra = "",
) {
  const base = `rounded-2xl border px-4 py-3.5 text-left font-medium transition-colors ${extra}`;
  if (!answered) {
    return `${base} border-zinc-800 bg-zinc-900 text-zinc-100 hover:border-amber-400/50`;
  }
  if (isCorrect) {
    return `${base} border-emerald-500 bg-emerald-500/15 text-emerald-300`;
  }
  if (isChosen) {
    return `${base} border-red-500 bg-red-500/15 text-red-300`;
  }
  return `${base} border-zinc-800 bg-zinc-900 text-zinc-500`;
}

function yesNoClass(
  answered: { correct: boolean; chosen?: string } | null,
  isCorrectChoice: boolean,
  isChosen: boolean,
) {
  const base = "rounded-2xl border px-4 py-4 font-semibold transition-colors";
  if (!answered) {
    return `${base} border-zinc-800 bg-zinc-900 text-zinc-100 hover:border-amber-400/50`;
  }
  if (isCorrectChoice) {
    return `${base} border-emerald-500 bg-emerald-500/15 text-emerald-300`;
  }
  if (isChosen) {
    return `${base} border-red-500 bg-red-500/15 text-red-300`;
  }
  return `${base} border-zinc-800 bg-zinc-900 text-zinc-500`;
}

function RoundEndScreen({
  score,
  missed,
  onContinue,
  onHome,
}: {
  score: number;
  missed: string[];
  onContinue: () => void;
  onHome: () => void;
}) {
  const uniqueMissed = [...new Set(missed)];
  return (
    <div className="mx-auto max-w-md px-5 pt-16 pb-16 text-center">
      <GlassWater className="size-10 text-amber-400 mx-auto mb-4" />
      <h2 className="font-serif text-2xl font-bold text-white mb-1">Round complete</h2>
      <p className="text-zinc-400 mb-8">
        <span className="text-white font-semibold">{score}</span> / {ROUND_LENGTH} correct
      </p>

      {uniqueMissed.length > 0 && (
        <div className="mb-8 text-left">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Missed this round
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {uniqueMissed.map((name) => (
              <span
                key={name}
                className="rounded-full bg-red-500/10 text-red-300 px-2.5 py-1 text-xs font-medium"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          onClick={onContinue}
          className="w-full rounded-2xl bg-amber-400 text-zinc-950 font-semibold py-3.5 hover:bg-amber-300 transition-colors"
        >
          Keep drilling
        </button>
        <button
          onClick={onHome}
          className="w-full rounded-2xl border border-zinc-800 text-zinc-300 font-medium py-3.5 hover:bg-zinc-900 transition-colors"
        >
          Back to menu
        </button>
      </div>
    </div>
  );
}

function BrowseScreen({
  filters,
  onFiltersChange,
  onExit,
}: {
  filters: BaseSpirit[];
  onFiltersChange: (f: BaseSpirit[]) => void;
  onExit: () => void;
}) {
  const pool = useMemo(() => poolForFilters(filters), [filters]);

  return (
    <div className="mx-auto max-w-md px-5 pb-16 pt-6">
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={onExit}
          className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="size-5" />
        </button>
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Wine className="size-4 text-amber-400" /> Drink library
        </div>
        <div className="w-9" />
      </div>

      <div className="mb-5">
        <SpiritFilterRow filters={filters} onChange={onFiltersChange} />
      </div>

      <div className="flex flex-col gap-3">
        {pool.map((c) => (
          <div key={c.id} className="rounded-2xl bg-zinc-900 border border-zinc-800 px-4 py-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif text-lg font-semibold text-white">{c.name}</h3>
              <span className="text-[11px] font-medium uppercase tracking-wide text-amber-300">
                {spiritLabel(c.baseSpirit)}
              </span>
            </div>
            <p className="text-sm text-zinc-400 mb-2">{c.ingredients.join(", ")}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {c.flavor.map((f) => (
                <FlavorBadge key={f} tag={f} />
              ))}
              <span className="text-xs text-zinc-500 ml-auto">{c.glass}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
