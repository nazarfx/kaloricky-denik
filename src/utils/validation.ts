import type { Units } from '../types';

export const LIMITS = {
  nameMax: 60,
  gramsMax: 5000,
  caloriesMax: 5000,
  macroMax: 1000,
} as const;

export interface EntryForm {
  name: string;
  grams: string;
  calories: string;
  protein: string;
  fat: string;
  carbs: string;
  date: string;
}

export type EntryErrors = Partial<Record<keyof EntryForm | 'form', string>>;

export interface ProfileForm {
  currentWeight: string;
  targetWeight: string;
  calorieGoal: string;
  proteinGoal: string;
}

export type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

/** Převede text na číslo; akceptuje čárku i tečku. Neplatný vstup → NaN. */
export function parseNumber(value: string): number {
  const s = value.trim().replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}

interface NumberRule {
  max: number;
  min?: number;
  /** Hodnota musí být > 0 */
  positive?: boolean;
}

function checkNumber(raw: string, rule: NumberRule): string | undefined {
  if (raw.trim() === '') return 'Pole je povinné';
  const n = parseNumber(raw);
  if (Number.isNaN(n)) return 'Zadejte platné číslo';
  if (n < 0) return 'Hodnota nesmí být záporná';
  if (rule.positive && n === 0) return 'Hodnota musí být větší než 0';
  if (rule.min !== undefined && n < rule.min) return `Minimální hodnota je ${rule.min}`;
  if (n > rule.max) return `Maximální hodnota je ${rule.max}`;
  return undefined;
}

export function validateEntry(form: EntryForm): EntryErrors {
  const errors: EntryErrors = {};

  const name = form.name.trim();
  if (name === '') errors.name = 'Zadejte název produktu';
  else if (name.length > LIMITS.nameMax) {
    errors.name = `Název může mít nejvýše ${LIMITS.nameMax} znaků`;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) errors.date = 'Zadejte platné datum';

  const grams = checkNumber(form.grams, { max: LIMITS.gramsMax, positive: true });
  if (grams) errors.grams = grams;
  const calories = checkNumber(form.calories, { max: LIMITS.caloriesMax });
  if (calories) errors.calories = calories;
  const protein = checkNumber(form.protein, { max: LIMITS.macroMax });
  if (protein) errors.protein = protein;
  const fat = checkNumber(form.fat, { max: LIMITS.macroMax });
  if (fat) errors.fat = fat;
  const carbs = checkNumber(form.carbs, { max: LIMITS.macroMax });
  if (carbs) errors.carbs = carbs;

  // Logická kontrola: makroživiny nemohou vážit víc než celá porce
  if (!errors.grams && !errors.protein && !errors.fat && !errors.carbs) {
    const macroSum = parseNumber(form.protein) + parseNumber(form.fat) + parseNumber(form.carbs);
    if (macroSum > parseNumber(form.grams) + 0.01) {
      errors.form = 'Součet bílkovin, tuků a sacharidů nemůže přesáhnout hmotnost porce.';
    }
  }

  return errors;
}

export function validateProfileForm(form: ProfileForm, units: Units): ProfileErrors {
  const errors: ProfileErrors = {};
  const weightRule: NumberRule =
    units === 'metric'
      ? { min: 20, max: 300, positive: true }
      : { min: 44, max: 660, positive: true };

  const current = checkNumber(form.currentWeight, weightRule);
  if (current) errors.currentWeight = current;
  const target = checkNumber(form.targetWeight, weightRule);
  if (target) errors.targetWeight = target;
  const calories = checkNumber(form.calorieGoal, { min: 800, max: 10000, positive: true });
  if (calories) errors.calorieGoal = calories;
  const protein = checkNumber(form.proteinGoal, { min: 10, max: 500, positive: true });
  if (protein) errors.proteinGoal = protein;

  return errors;
}
