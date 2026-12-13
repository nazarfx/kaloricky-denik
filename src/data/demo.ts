import type { Entry, MealType, WeightRecord } from '../types';
import { scaleNutrients } from '../utils/calc';
import { addDays } from '../utils/date';
import { makeId } from '../utils/storage';
import { findTemplate } from './templates';

/** Plán dne: [jídlo, [id šablon]] – střídá se podle dne, aby grafy nebyly ploché. */
const PLAN: Array<Array<[MealType, string[]]>> = [
  [
    ['breakfast', ['oats', 'milk', 'banana']],
    ['lunch', ['chicken', 'rice']],
    ['dinner', ['salmon', 'potato']],
    ['snack', ['apple']],
  ],
  [
    ['breakfast', ['egg', 'bread']],
    ['lunch', ['pasta', 'cheese']],
    ['dinner', ['chicken', 'rice']],
    ['snack', ['yogurt', 'almonds']],
  ],
  [
    ['breakfast', ['yogurt', 'oats']],
    ['lunch', ['salmon', 'rice']],
    ['dinner', ['bread', 'cheese', 'egg']],
    ['snack', ['banana']],
  ],
];

/** Deterministické „náhodné“ číslo 0–1, ať je demo vždy stejné. */
const pseudo = (seed: number): number => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Vygeneruje 14 dní záznamů jídel a 30 dní hmotnosti (končí na 75 kg dnes). */
export function generateDemoData(today: string): { entries: Entry[]; weights: WeightRecord[] } {
  const entries: Entry[] = [];

  for (let d = 0; d < 14; d++) {
    const date = addDays(today, -d);
    const plan = PLAN[d % PLAN.length];
    let n = 0;
    for (const [meal, ids] of plan) {
      for (const id of ids) {
        const tpl = findTemplate(id);
        if (!tpl) continue;
        const variation = 0.85 + 0.3 * pseudo(d * 10 + n);
        const grams = Math.max(5, Math.round((tpl.defaultGrams * variation) / 5) * 5);
        entries.push({
          id: makeId(),
          date,
          meal,
          name: tpl.name,
          grams,
          ...scaleNutrients(tpl, grams),
        });
        n += 1;
      }
    }
  }

  const weights: WeightRecord[] = [];
  for (let d = 29; d >= 0; d--) {
    if (d % 3 === 1) continue; // některé dny se nevážilo
    const weight = 75 + d * 0.08 + 0.25 * Math.sin(d * 1.7);
    weights.push({ date: addDays(today, -d), weight: Math.round(weight * 10) / 10 });
  }

  return { entries, weights };
}
