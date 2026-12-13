import type { FoodTemplate } from '../types';

/** Mock databáze častých potravin – hodnoty na 100 g. */
export const FOOD_TEMPLATES: FoodTemplate[] = [
  { id: 'oats', name: 'Ovesné vločky', calories: 372, protein: 13.5, fat: 7, carbs: 58.7, defaultGrams: 60 },
  { id: 'egg', name: 'Vejce', calories: 143, protein: 12.6, fat: 9.5, carbs: 0.7, defaultGrams: 120 },
  { id: 'milk', name: 'Mléko polotučné', calories: 47, protein: 3.4, fat: 1.5, carbs: 4.8, defaultGrams: 200 },
  { id: 'yogurt', name: 'Bílý jogurt', calories: 61, protein: 3.5, fat: 3.2, carbs: 4.7, defaultGrams: 150 },
  { id: 'banana', name: 'Banán', calories: 89, protein: 1.1, fat: 0.3, carbs: 22.8, defaultGrams: 120 },
  { id: 'apple', name: 'Jablko', calories: 52, protein: 0.3, fat: 0.2, carbs: 13.8, defaultGrams: 180 },
  { id: 'bread', name: 'Chléb žitný', calories: 259, protein: 8.5, fat: 3.3, carbs: 48, defaultGrams: 80 },
  { id: 'cheese', name: 'Eidam 30 %', calories: 260, protein: 28, fat: 16, carbs: 1, defaultGrams: 40 },
  { id: 'chicken', name: 'Kuřecí prsa', calories: 165, protein: 31, fat: 3.6, carbs: 0, defaultGrams: 150 },
  { id: 'salmon', name: 'Losos', calories: 208, protein: 20, fat: 13, carbs: 0, defaultGrams: 150 },
  { id: 'rice', name: 'Rýže vařená', calories: 130, protein: 2.7, fat: 0.3, carbs: 28, defaultGrams: 200 },
  { id: 'pasta', name: 'Těstoviny vařené', calories: 158, protein: 5.8, fat: 0.9, carbs: 30.9, defaultGrams: 250 },
  { id: 'potato', name: 'Brambory vařené', calories: 77, protein: 2, fat: 0.1, carbs: 17, defaultGrams: 250 },
  { id: 'almonds', name: 'Mandle', calories: 579, protein: 21, fat: 50, carbs: 22, defaultGrams: 30 },
];

export const findTemplate = (id: string): FoodTemplate | undefined =>
  FOOD_TEMPLATES.find((t) => t.id === id);
