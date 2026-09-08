export type BaseSpirit = "tequila" | "rum" | "vodka" | "gin" | "whiskey";

export type FlavorTag = "sweet" | "sour" | "strong" | "refreshing" | "bitter";

export interface Cocktail {
  id: string;
  name: string;
  baseSpirit: BaseSpirit;
  ingredients: string[];
  flavor: FlavorTag[];
  glass: string;
}

export type QuizMode = "spirit" | "ingredients" | "flavor-fit" | "ingredient-lookup";

export interface CocktailStat {
  seen: number;
  wrong: number;
  streak: number;
}

export type StatsMap = Record<string, CocktailStat>;

export interface CocktailDrillState {
  stats: StatsMap;
  filters: BaseSpirit[];
  sessionsCompleted: number;
}

export type QuestionSpirit = {
  kind: "spirit";
  cocktailId: string;
  prompt: string;
  options: BaseSpirit[];
  correct: BaseSpirit;
};

export type QuestionIngredients = {
  kind: "ingredients";
  cocktailId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
};

export type QuestionFlavorFit = {
  kind: "flavor-fit";
  cocktailId: string;
  scenario: string;
  candidateName: string;
  correct: boolean;
  explain: string;
};

export type QuestionIngredientLookup = {
  kind: "ingredient-lookup";
  cocktailId: string;
  ingredient: string;
  candidateName: string;
  correct: boolean;
  explain: string;
};

export type Question =
  | QuestionSpirit
  | QuestionIngredients
  | QuestionFlavorFit
  | QuestionIngredientLookup;
