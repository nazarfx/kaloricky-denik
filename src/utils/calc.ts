import { MEALS } from '../constants';
import type { Entry, FoodTemplate, Macros, MealType, WeightRecord } from '../types';
import { addDays, parseISO } from './date';

export const round1 = (n: number): number => Math.round(n * 10) / 10;

const LB_PER_KG = 2.20462;
export const kgToLb = (kg: number): number => kg * LB_PER_KG;
export const lbToKg = (lb: number): number => lb / LB_PER_KG;

/** Součet kalorií a makroživin. */
export function sumMacros(entries: Macros[]): Macros {
  const t = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      fat: acc.fat + e.fat,
      carbs: acc.carbs + e.carbs,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 },
  );
  return {
    calories: Math.round(t.calories),
    protein: round1(t.protein),
    fat: round1(t.fat),
    carbs: round1(t.carbs),
  };
}

/**
 * Podíl makroživin na energii v procentech (bílkoviny a sacharidy 4 kcal/g, tuky 9 kcal/g).
 * Součet je vždy přesně 100 (metoda největšího zbytku), nebo 0 při prázdných datech.
 */
export function macroShares(m: Pick<Macros, 'protein' | 'fat' | 'carbs'>): {
  protein: number;
  fat: number;
  carbs: number;
} {
  const kcal = { protein: m.protein * 4, fat: m.fat * 9, carbs: m.carbs * 4 };
  const total = kcal.protein + kcal.fat + kcal.carbs;
  const result = { protein: 0, fat: 0, carbs: 0 };
  if (total <= 0) return result;

  const keys = ['protein', 'fat', 'carbs'] as const;
  const raw = keys.map((k) => ({ k, value: (kcal[k] / total) * 100 }));
  raw.forEach((r) => {
    result[r.k] = Math.floor(r.value);
  });
  let rest = 100 - keys.reduce((sum, k) => sum + result[k], 0);
  [...raw]
    .sort((a, b) => b.value - Math.floor(b.value) - (a.value - Math.floor(a.value)))
    .forEach((r) => {
      if (rest > 0) {
        result[r.k] += 1;
        rest -= 1;
      }
    });
  return result;
}

/** Procento splnění cíle (bez ořezu – může být > 100). */
export function percentOf(value: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.round((value / goal) * 100);
}

/** Přepočet nutričních hodnot šablony (na 100 g) na zadanou gramáž. */
export function scaleNutrients(template: FoodTemplate, grams: number): Macros {
  const f = grams / 100;
  return {
    calories: Math.round(template.calories * f),
    protein: round1(template.protein * f),
    fat: round1(template.fat * f),
    carbs: round1(template.carbs * f),
  };
}

export function groupByMeal(entries: Entry[]): Record<MealType, Entry[]> {
  const groups: Record<MealType, Entry[]> = { breakfast: [], lunch: [], dinner: [], snack: [] };
  for (const meal of MEALS) groups[meal] = entries.filter((e) => e.meal === meal);
  return groups;
}

/**
 * Průměrný denní příjem kalorií podle dne v týdnu (index 0 = pondělí).
 * Průměruje se jen přes dny, které mají nějaký záznam.
 */
export function averageCaloriesByWeekday(entries: Pick<Entry, 'date' | 'calories'>[]): number[] {
  const perDay = new Map<string, number>();
  for (const e of entries) perDay.set(e.date, (perDay.get(e.date) ?? 0) + e.calories);

  const sums = new Array<number>(7).fill(0);
  const counts = new Array<number>(7).fill(0);
  perDay.forEach((kcal, date) => {
    const idx = (parseISO(date).getDay() + 6) % 7;
    sums[idx] += kcal;
    counts[idx] += 1;
  });
  return sums.map((s, i) => (counts[i] ? Math.round(s / counts[i]) : 0));
}

/** Záznamy hmotnosti za posledních `days` dní (včetně dneška), seřazené podle data. */
export function weightsInRange(
  weights: WeightRecord[],
  days: number,
  today: string,
): WeightRecord[] {
  const from = addDays(today, -(days - 1));
  return weights
    .filter((w) => w.date >= from && w.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Diakritika a velikost písmen nehrají roli při hledání. */
export function normalizeText(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}
