import { COCKTAILS, SPIRITS } from "./data";
import type { BaseSpirit, Cocktail, FlavorTag, Question, StatsMap } from "./types";

const ALL_SPIRITS: BaseSpirit[] = SPIRITS.map((s) => s.id);

export function poolForFilters(filters: BaseSpirit[]): Cocktail[] {
  const active = filters.length > 0 ? filters : ALL_SPIRITS;
  const filtered = COCKTAILS.filter((c) => active.includes(c.baseSpirit));
  return filtered.length >= 3 ? filtered : COCKTAILS;
}

function weightFor(stats: StatsMap, cocktailId: string): number {
  const s = stats[cocktailId];
  if (!s || s.seen === 0) return 3;
  const recentBoost = s.streak >= 2 ? 0.4 : 1;
  return Math.max(0.3, (1 + s.wrong * 2) * recentBoost);
}

function pickWeighted(pool: Cocktail[], stats: StatsMap, exclude?: Set<string>): Cocktail {
  const candidates = exclude ? pool.filter((c) => !exclude.has(c.id)) : pool;
  const list = candidates.length > 0 ? candidates : pool;
  const weights = list.map((c) => weightFor(stats, c.id));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sample<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

// ---- Mode 1: drink name -> base spirit ----
function buildSpiritQuestion(pool: Cocktail[], stats: StatsMap): Question {
  const target = pickWeighted(pool, stats);
  const decoys = sample(
    ALL_SPIRITS.filter((s) => s !== target.baseSpirit),
    3,
  );
  return {
    kind: "spirit",
    cocktailId: target.id,
    prompt: `What's the base spirit in a ${target.name}?`,
    options: shuffle([target.baseSpirit, ...decoys]),
    correct: target.baseSpirit,
  };
}

// ---- Mode 2: drink name -> ingredients ----
function buildIngredientsQuestion(pool: Cocktail[], stats: StatsMap): Question {
  const target = pickWeighted(pool, stats);
  const otherDrinks = COCKTAILS.filter((c) => c.id !== target.id);
  const sameSpirit = otherDrinks.filter((c) => c.baseSpirit === target.baseSpirit);
  const decoyPool = sameSpirit.length >= 3 ? sameSpirit : otherDrinks;
  const decoyDrinks = sample(decoyPool, 3);
  const correctText = target.ingredients.join(", ");
  const options = shuffle([correctText, ...decoyDrinks.map((d) => d.ingredients.join(", "))]);
  return {
    kind: "ingredients",
    cocktailId: target.id,
    prompt: `Which ingredient list makes a ${target.name}?`,
    options,
    correctIndex: options.indexOf(correctText),
  };
}

// ---- Mode 3: reverse — flavor scenario -> does this drink fit ----
const SCENARIOS: { text: string; include: FlavorTag[]; exclude: FlavorTag[] }[] = [
  {
    text: "A guest wants something fruity and refreshing, not too strong.",
    include: ["sweet", "refreshing"],
    exclude: ["strong"],
  },
  {
    text: "A guest wants something bitter and boozy — no sugar bombs.",
    include: ["bitter", "strong"],
    exclude: ["sweet"],
  },
  {
    text: "A guest wants something sour and light to sip outside.",
    include: ["sour", "refreshing"],
    exclude: ["strong"],
  },
  {
    text: "A guest wants something sweet and easy-drinking, nothing bitter.",
    include: ["sweet"],
    exclude: ["bitter", "strong"],
  },
  {
    text: "A guest wants something strong to sip slowly — bitter is fine.",
    include: ["strong"],
    exclude: ["refreshing"],
  },
  {
    text: "A guest wants something crisp and refreshing, not sweet.",
    include: ["refreshing"],
    exclude: ["sweet"],
  },
  {
    text: "A guest wants something bold and bitter, like an aperitif.",
    include: ["bitter"],
    exclude: ["sweet", "refreshing"],
  },
  {
    text: "A guest wants something sour but not too strong.",
    include: ["sour"],
    exclude: ["strong"],
  },
];

function fitsScenario(drink: Cocktail, scenario: (typeof SCENARIOS)[number]): boolean {
  const hasInclude = scenario.include.every((t) => drink.flavor.includes(t));
  const hasExclude = scenario.exclude.some((t) => drink.flavor.includes(t));
  return hasInclude && !hasExclude;
}

function describeFlavor(drink: Cocktail): string {
  return drink.flavor.join(" + ");
}

function buildFlavorFitQuestion(pool: Cocktail[], stats: StatsMap): Question {
  const scenario = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)];
  const fits = pool.filter((c) => fitsScenario(c, scenario));
  const doesntFit = pool.filter((c) => !fitsScenario(c, scenario));
  let side: Cocktail[];
  let correct: boolean;
  if (fits.length > 0 && doesntFit.length > 0) {
    correct = Math.random() < 0.5;
    side = correct ? fits : doesntFit;
  } else if (fits.length > 0) {
    side = fits;
    correct = true;
  } else {
    side = doesntFit;
    correct = false;
  }
  const target = pickWeighted(side, stats);
  return {
    kind: "flavor-fit",
    cocktailId: target.id,
    scenario: scenario.text,
    candidateName: target.name,
    correct,
    explain: `${target.name} is ${describeFlavor(target)}.`,
  };
}

// ---- Mode 4: ingredient -> which drinks use it ----
function buildIngredientLookupQuestion(pool: Cocktail[], stats: StatsMap): Question {
  const counts = new Map<string, number>();
  for (const drink of pool) {
    for (const ing of drink.ingredients) {
      counts.set(ing, (counts.get(ing) ?? 0) + 1);
    }
  }
  const shared = [...counts.entries()].filter(([, n]) => n >= 2).map(([ing]) => ing);
  const vocabulary = shared.length > 0 ? shared : [...counts.keys()];
  const ingredient = vocabulary[Math.floor(Math.random() * vocabulary.length)];

  const contains = pool.filter((c) => c.ingredients.includes(ingredient));
  const notContains = pool.filter((c) => !c.ingredients.includes(ingredient));
  let side: Cocktail[];
  let correct: boolean;
  if (contains.length > 0 && notContains.length > 0) {
    correct = Math.random() < 0.5;
    side = correct ? contains : notContains;
  } else if (contains.length > 0) {
    side = contains;
    correct = true;
  } else {
    side = notContains;
    correct = false;
  }
  const target = pickWeighted(side, stats);
  return {
    kind: "ingredient-lookup",
    cocktailId: target.id,
    ingredient,
    candidateName: target.name,
    correct,
    explain: `${target.name}: ${target.ingredients.join(", ")}.`,
  };
}

export function buildQuestion(mode: Question["kind"], pool: Cocktail[], stats: StatsMap): Question {
  switch (mode) {
    case "spirit":
      return buildSpiritQuestion(pool, stats);
    case "ingredients":
      return buildIngredientsQuestion(pool, stats);
    case "flavor-fit":
      return buildFlavorFitQuestion(pool, stats);
    case "ingredient-lookup":
      return buildIngredientLookupQuestion(pool, stats);
  }
}
