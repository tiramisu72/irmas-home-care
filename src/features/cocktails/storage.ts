import type { BaseSpirit, CocktailDrillState, StatsMap } from "./types";
import { SPIRITS } from "./data";

const STORAGE_KEY = "cocktail-drill:v1";

const ALL_SPIRITS: BaseSpirit[] = SPIRITS.map((s) => s.id);

function defaultState(): CocktailDrillState {
  return { stats: {}, filters: [...ALL_SPIRITS], sessionsCompleted: 0 };
}

export function loadState(): CocktailDrillState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<CocktailDrillState>;
    return {
      stats: parsed.stats ?? {},
      filters:
        Array.isArray(parsed.filters) && parsed.filters.length > 0
          ? parsed.filters.filter((f): f is BaseSpirit => ALL_SPIRITS.includes(f as BaseSpirit))
          : [...ALL_SPIRITS],
      sessionsCompleted: parsed.sessionsCompleted ?? 0,
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state: CocktailDrillState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage unavailable (private mode, quota) — fail silently, drilling still works this session
  }
}

export function recordAnswer(stats: StatsMap, cocktailId: string, correct: boolean): StatsMap {
  const prev = stats[cocktailId] ?? { seen: 0, wrong: 0, streak: 0 };
  const next = {
    seen: prev.seen + 1,
    wrong: prev.wrong + (correct ? 0 : 1),
    streak: correct ? prev.streak + 1 : 0,
  };
  return { ...stats, [cocktailId]: next };
}

export function resetProgress(): CocktailDrillState {
  const fresh = defaultState();
  saveState(fresh);
  return fresh;
}
