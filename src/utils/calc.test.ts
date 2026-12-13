import { describe, expect, it } from 'vitest';
import type { FoodTemplate } from '../types';
import {
  averageCaloriesByWeekday,
  kgToLb,
  lbToKg,
  macroShares,
  normalizeText,
  percentOf,
  scaleNutrients,
  sumMacros,
  weightsInRange,
} from './calc';
import { addDays } from './date';

describe('sumMacros', () => {
  it('sečte kalorie a makroživiny', () => {
    const total = sumMacros([
      { calories: 300, protein: 10.5, fat: 5, carbs: 40 },
      { calories: 200, protein: 4.5, fat: 7.25, carbs: 10 },
    ]);
    expect(total).toEqual({ calories: 500, protein: 15, fat: 12.3, carbs: 50 });
  });

  it('vrátí nuly pro prázdný seznam', () => {
    expect(sumMacros([])).toEqual({ calories: 0, protein: 0, fat: 0, carbs: 0 });
  });
});

describe('macroShares', () => {
  it('spočítá podíl na energii (4/4/9 kcal na gram)', () => {
    // 50 g B = 200 kcal, 50 g S = 200 kcal, 0 g T
    expect(macroShares({ protein: 50, fat: 0, carbs: 50 })).toEqual({ protein: 50, fat: 0, carbs: 50 });
  });

  it('součet procent je vždy 100', () => {
    const s = macroShares({ protein: 100, fat: 100, carbs: 100 });
    expect(s.protein + s.fat + s.carbs).toBe(100);
    expect(s.fat).toBe(53);
  });

  it('vrátí nuly, když nejsou žádná data', () => {
    expect(macroShares({ protein: 0, fat: 0, carbs: 0 })).toEqual({ protein: 0, fat: 0, carbs: 0 });
  });
});

describe('percentOf', () => {
  it('počítá procento cíle', () => {
    expect(percentOf(500, 2000)).toBe(25);
    expect(percentOf(3000, 2000)).toBe(150);
  });

  it('při nulovém cíli vrací 0', () => {
    expect(percentOf(100, 0)).toBe(0);
  });
});

describe('scaleNutrients', () => {
  const chicken: FoodTemplate = {
    id: 'c',
    name: 'Kuřecí prsa',
    calories: 165,
    protein: 31,
    fat: 3.6,
    carbs: 0,
    defaultGrams: 150,
  };

  it('přepočítá hodnoty z 100 g na zadanou gramáž', () => {
    expect(scaleNutrients(chicken, 150)).toEqual({ calories: 248, protein: 46.5, fat: 5.4, carbs: 0 });
  });
});

describe('averageCaloriesByWeekday', () => {
  it('průměruje po dnech v týdnu (index 0 = pondělí)', () => {
    // 2026-11-16 a 2026-11-23 jsou pondělky, 2026-11-22 je neděle
    const result = averageCaloriesByWeekday([
      { date: '2026-11-16', calories: 400 },
      { date: '2026-11-16', calories: 100 },
      { date: '2026-11-23', calories: 700 },
      { date: '2026-11-22', calories: 1000 },
    ]);
    expect(result[0]).toBe(600);
    expect(result[6]).toBe(1000);
    expect(result.slice(1, 6)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('weightsInRange', () => {
  it('vrátí jen záznamy z posledních N dní, seřazené', () => {
    const today = '2026-11-22';
    const result = weightsInRange(
      [
        { date: '2026-11-20', weight: 75 },
        { date: '2026-10-01', weight: 80 },
        { date: '2026-11-10', weight: 76 },
      ],
      14,
      today,
    );
    expect(result.map((w) => w.date)).toEqual(['2026-11-10', '2026-11-20']);
  });
});

describe('pomocné funkce', () => {
  it('addDays přechází přes hranici měsíce', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('převod kg ↔ lb je zpětně konzistentní', () => {
    expect(lbToKg(kgToLb(70))).toBeCloseTo(70, 5);
  });

  it('normalizeText ignoruje diakritiku a velikost písmen', () => {
    expect(normalizeText('Kuřecí PRSA')).toBe('kureci prsa');
  });
});
