import { useMemo, useState } from 'react';
import EntryList from '../components/EntryList';
import { MEALS, MEAL_LABELS } from '../constants';
import { useApp } from '../context/AppContext';
import type { MealType } from '../types';
import { groupByMeal, normalizeText, sumMacros } from '../utils/calc';
import { addDays, formatDateLong, todayISO } from '../utils/date';

export default function Diary() {
  const { data, deleteEntry } = useApp();
  const today = todayISO();
  const yesterday = addDays(today, -1);

  const [date, setDate] = useState(today);
  const [query, setQuery] = useState('');
  const [meal, setMeal] = useState<MealType | 'all'>('all');

  const dayEntries = useMemo(() => data.entries.filter((e) => e.date === date), [data.entries, date]);

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    return dayEntries.filter(
      (e) => (meal === 'all' || e.meal === meal) && (q === '' || normalizeText(e.name).includes(q)),
    );
  }, [dayEntries, query, meal]);

  const groups = useMemo(() => groupByMeal(filtered), [filtered]);
  const total = useMemo(() => sumMacros(filtered), [filtered]);

  const heading = date === today ? 'Dnes' : date === yesterday ? 'Včera' : formatDateLong(date);
  const isFiltering = query.trim() !== '' || meal !== 'all';

  return (
    <>
      <h1>Deník</h1>

      <section className="card" aria-label="Výběr dne a filtry">
        <div className="toolbar">
          <button type="button" className="btn btn-ghost" aria-label="Předchozí den" onClick={() => setDate(addDays(date, -1))}>
            ←
          </button>
          <button type="button" className="btn btn-ghost" aria-pressed={date === today} onClick={() => setDate(today)}>
            Dnes
          </button>
          <button type="button" className="btn btn-ghost" aria-pressed={date === yesterday} onClick={() => setDate(yesterday)}>
            Včera
          </button>
          <button type="button" className="btn btn-ghost" aria-label="Následující den" onClick={() => setDate(addDays(date, 1))}>
            →
          </button>
          <label className="inline-label">
            <span className="sr-only">Vybrat datum</span>
            <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          </label>
        </div>

        <div className="toolbar">
          <label className="inline-label grow">
            <span className="sr-only">Hledat podle názvu</span>
            <input
              type="search"
              placeholder="Hledat podle názvu…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="inline-label">
            <span className="sr-only">Filtrovat podle jídla</span>
            <select value={meal} onChange={(e) => setMeal(e.target.value as MealType | 'all')}>
              <option value="all">Všechna jídla</option>
              {MEALS.map((m) => (
                <option key={m} value={m}>
                  {MEAL_LABELS[m]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section aria-labelledby="day-title">
        <div className="row-between">
          <h2 id="day-title">{heading}</h2>
          <p className="muted">
            Celkem <strong>{total.calories} kcal</strong> · B {total.protein} g · T {total.fat} g · S {total.carbs} g
          </p>
        </div>

        {filtered.length === 0 ? (
          <p className="card muted">
            {isFiltering ? 'Žádný záznam neodpovídá filtru.' : 'Pro tento den nejsou žádné záznamy.'}
          </p>
        ) : (
          MEALS.filter((m) => groups[m].length > 0).map((m) => (
            <section key={m} className="card" aria-labelledby={`meal-${m}`}>
              <div className="row-between">
                <h3 id={`meal-${m}`}>{MEAL_LABELS[m]}</h3>
                <span className="muted">{sumMacros(groups[m]).calories} kcal</span>
              </div>
              <EntryList entries={groups[m]} onDelete={deleteEntry} />
            </section>
          ))
        )}
      </section>
    </>
  );
}
