import { describe, expect, it } from 'vitest';
import { parseNumber, validateEntry, validateProfileForm, type EntryForm } from './validation';

const valid: EntryForm = {
  name: 'Ovesná kaše',
  grams: '200',
  calories: '350',
  protein: '12',
  fat: '6',
  carbs: '60',
  date: '2026-11-22',
};

describe('parseNumber', () => {
  it('akceptuje tečku i čárku', () => {
    expect(parseNumber('12.5')).toBe(12.5);
    expect(parseNumber('12,5')).toBe(12.5);
  });

  it('neplatný vstup vrací NaN', () => {
    expect(parseNumber('abc')).toBeNaN();
    expect(parseNumber('')).toBeNaN();
    expect(parseNumber('1e3')).toBeNaN();
  });
});

describe('validateEntry', () => {
  it('platný záznam nemá žádné chyby', () => {
    expect(validateEntry(valid)).toEqual({});
  });

  it('vyžaduje název a všechna číselná pole', () => {
    const errors = validateEntry({ ...valid, name: '  ', grams: '', calories: '', protein: '', fat: '', carbs: '' });
    expect(errors.name).toBeDefined();
    expect(errors.grams).toBeDefined();
    expect(errors.calories).toBeDefined();
    expect(errors.protein).toBeDefined();
    expect(errors.fat).toBeDefined();
    expect(errors.carbs).toBeDefined();
  });

  it('zakazuje záporná čísla', () => {
    const errors = validateEntry({ ...valid, calories: '-10', protein: '-1' });
    expect(errors.calories).toBe('Hodnota nesmí být záporná');
    expect(errors.protein).toBe('Hodnota nesmí být záporná');
  });

  it('hmotnost musí být větší než 0', () => {
    expect(validateEntry({ ...valid, grams: '0' }).grams).toBe('Hodnota musí být větší než 0');
  });

  it('kontroluje horní limity', () => {
    expect(validateEntry({ ...valid, grams: '99999' }).grams).toBeDefined();
    expect(validateEntry({ ...valid, calories: '6000' }).calories).toBeDefined();
  });

  it('součet makroživin nesmí přesáhnout hmotnost porce', () => {
    const errors = validateEntry({ ...valid, grams: '50', protein: '30', fat: '20', carbs: '30' });
    expect(errors.form).toBeDefined();
  });

  it('odmítne nečíselné hodnoty', () => {
    expect(validateEntry({ ...valid, fat: 'moc' }).fat).toBe('Zadejte platné číslo');
  });
});

describe('validateProfileForm', () => {
  const form = { currentWeight: '75', targetWeight: '70', calorieGoal: '2200', proteinGoal: '120' };

  it('platný profil projde', () => {
    expect(validateProfileForm(form, 'metric')).toEqual({});
  });

  it('odmítne nereálné hodnoty', () => {
    const errors = validateProfileForm({ ...form, currentWeight: '5', calorieGoal: '100' }, 'metric');
    expect(errors.currentWeight).toBeDefined();
    expect(errors.calorieGoal).toBeDefined();
  });
});
