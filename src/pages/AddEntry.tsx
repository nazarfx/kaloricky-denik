import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Field from '../components/Field';
import { MEALS, MEAL_LABELS } from '../constants';
import { useApp } from '../context/AppContext';
import { FOOD_TEMPLATES, findTemplate } from '../data/templates';
import type { MealType } from '../types';
import { scaleNutrients } from '../utils/calc';
import { todayISO } from '../utils/date';
import { parseNumber, validateEntry, type EntryForm } from '../utils/validation';

const emptyForm = (): EntryForm => ({
  name: '',
  grams: '',
  calories: '',
  protein: '',
  fat: '',
  carbs: '',
  date: todayISO(),
});

function guessMeal(): MealType {
  const h = new Date().getHours();
  if (h < 10) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 20) return 'dinner';
  return 'snack';
}

export default function AddEntry() {
  const { addEntry } = useApp();
  const [form, setForm] = useState<EntryForm>(emptyForm);
  const [meal, setMeal] = useState<MealType>(guessMeal);
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  // Chyby se počítají z aktuálního stavu formuláře (po prvním odeslání se aktualizují průběžně).
  const errors = useMemo(() => (submitted ? validateEntry(form) : {}), [submitted, form]);

  const setField = (key: keyof EntryForm) => (value: string) => {
    setSuccess(null);
    setForm((f) => ({ ...f, [key]: value }));
    // Ruční úprava názvu / nutričních hodnot ruší vazbu na šablonu
    if (key !== 'grams' && key !== 'date') setTemplateId(null);
  };

  const onGramsChange = (value: string) => {
    setSuccess(null);
    const tpl = templateId ? findTemplate(templateId) : undefined;
    const grams = parseNumber(value);
    if (tpl && grams > 0 && grams <= 5000) {
      const n = scaleNutrients(tpl, grams);
      setForm((f) => ({
        ...f,
        grams: value,
        calories: String(n.calories),
        protein: String(n.protein),
        fat: String(n.fat),
        carbs: String(n.carbs),
      }));
    } else {
      setForm((f) => ({ ...f, grams: value }));
    }
  };

  const applyTemplate = (id: string) => {
    const tpl = findTemplate(id);
    if (!tpl) return;
    const n = scaleNutrients(tpl, tpl.defaultGrams);
    setSuccess(null);
    setTemplateId(id);
    setForm((f) => ({
      ...f,
      name: tpl.name,
      grams: String(tpl.defaultGrams),
      calories: String(n.calories),
      protein: String(n.protein),
      fat: String(n.fat),
      carbs: String(n.carbs),
    }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validateEntry(form);
    if (Object.keys(found).length > 0) {
      setSuccess(null);
      return;
    }
    const name = form.name.trim();
    addEntry({
      date: form.date,
      meal,
      name,
      grams: parseNumber(form.grams),
      calories: parseNumber(form.calories),
      protein: parseNumber(form.protein),
      fat: parseNumber(form.fat),
      carbs: parseNumber(form.carbs),
    });
    setForm((f) => ({ ...emptyForm(), date: f.date }));
    setTemplateId(null);
    setSubmitted(false);
    setSuccess(`Záznam „${name}“ byl přidán.`);
  };

  return (
    <>
      <h1>Přidat záznam</h1>

      <section className="card" aria-labelledby="tpl-title">
        <h2 id="tpl-title">Rychlé přidání ze šablon</h2>
        <p className="muted small">Kliknutím předvyplníte formulář (hodnoty se přepočítají podle gramáže).</p>
        <div className="chips">
          {FOOD_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              className="chip"
              aria-pressed={templateId === t.id}
              title={`${t.calories} kcal / 100 g`}
              onClick={() => applyTemplate(t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
      </section>

      <form className="card" onSubmit={onSubmit} noValidate aria-label="Formulář nového záznamu">
        {success && (
          <p className="success" role="status">
            {success} <Link to="/diary">Zobrazit v deníku</Link>
          </p>
        )}

        <div className="form-grid">
          <Field id="name" label="Název produktu / jídla" required value={form.name} onChange={setField('name')} error={errors.name} />
          <Field id="date" label="Datum" type="date" required value={form.date} onChange={setField('date')} error={errors.date} />

          <div className="field">
            <label htmlFor="meal">Typ jídla</label>
            <select id="meal" value={meal} onChange={(e) => setMeal(e.target.value as MealType)}>
              {MEALS.map((m) => (
                <option key={m} value={m}>
                  {MEAL_LABELS[m]}
                </option>
              ))}
            </select>
          </div>

          <Field id="grams" label="Hmotnost" suffix="g" required inputMode="decimal" value={form.grams} onChange={onGramsChange} error={errors.grams} />
          <Field id="calories" label="Kalorie" suffix="kcal" required inputMode="decimal" value={form.calories} onChange={setField('calories')} error={errors.calories} />
          <Field id="protein" label="Bílkoviny" suffix="g" required inputMode="decimal" value={form.protein} onChange={setField('protein')} error={errors.protein} />
          <Field id="fat" label="Tuky" suffix="g" required inputMode="decimal" value={form.fat} onChange={setField('fat')} error={errors.fat} />
          <Field id="carbs" label="Sacharidy" suffix="g" required inputMode="decimal" value={form.carbs} onChange={setField('carbs')} error={errors.carbs} />
        </div>

        {errors.form && (
          <p className="error" role="alert">
            {errors.form}
          </p>
        )}

        <button type="submit" className="btn btn-primary">
          Přidat záznam
        </button>
      </form>
    </>
  );
}
