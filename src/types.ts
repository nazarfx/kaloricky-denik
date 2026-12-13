export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type Units = 'metric' | 'imperial';
export type Theme = 'light' | 'dark';

export interface Macros {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface Entry extends Macros {
  id: string;
  /** Datum ve formátu YYYY-MM-DD (lokální čas) */
  date: string;
  meal: MealType;
  name: string;
  grams: number;
}

export interface WeightRecord {
  date: string;
  /** Hmotnost vždy uložená v kg */
  weight: number;
}

export interface Profile {
  /** kg */
  currentWeight: number;
  /** kg */
  targetWeight: number;
  calorieGoal: number;
  proteinGoal: number;
  units: Units;
  theme: Theme;
}

export interface AppData {
  entries: Entry[];
  weights: WeightRecord[];
  profile: Profile;
}

/** Šablona potraviny – nutriční hodnoty na 100 g */
export interface FoodTemplate extends Macros {
  id: string;
  name: string;
  defaultGrams: number;
}
