import { MEALS } from '../constants';
import type { AppData, Entry, Profile, WeightRecord } from '../types';

export const DEFAULT_PROFILE: Profile = {
  currentWeight: 75,
  targetWeight: 70,
  calorieGoal: 2200,
  proteinGoal: 120,
  units: 'metric',
  theme: 'light',
};

export const DEFAULT_DATA: AppData = {
  entries: [],
  weights: [],
  profile: DEFAULT_PROFILE,
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isNonNegNumber = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0;

const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

function isEntry(v: unknown): v is Entry {
  return (
    isRecord(v) &&
    typeof v.id === 'string' &&
    isDate(v.date) &&
    typeof v.name === 'string' &&
    typeof v.meal === 'string' &&
    (MEALS as string[]).includes(v.meal) &&
    isNonNegNumber(v.grams) &&
    isNonNegNumber(v.calories) &&
    isNonNegNumber(v.protein) &&
    isNonNegNumber(v.fat) &&
    isNonNegNumber(v.carbs)
  );
}

function isWeight(v: unknown): v is WeightRecord {
  return isRecord(v) && isDate(v.date) && isNonNegNumber(v.weight);
}

function isProfile(v: unknown): v is Profile {
  return (
    isRecord(v) &&
    isNonNegNumber(v.currentWeight) &&
    isNonNegNumber(v.targetWeight) &&
    isNonNegNumber(v.calorieGoal) &&
    isNonNegNumber(v.proteinGoal) &&
    (v.units === 'metric' || v.units === 'imperial') &&
    (v.theme === 'light' || v.theme === 'dark')
  );
}

/** Type guard – ověřuje strukturu dat z LocalStorage i z importovaného JSON souboru. */
export function isAppData(v: unknown): v is AppData {
  return (
    isRecord(v) &&
    Array.isArray(v.entries) &&
    v.entries.every(isEntry) &&
    Array.isArray(v.weights) &&
    v.weights.every(isWeight) &&
    isProfile(v.profile)
  );
}

export function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
