import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import EntryList from '../components/EntryList';
import ProgressBar from '../components/ProgressBar';
import { useApp } from '../context/AppContext';
import { macroShares, percentOf, sumMacros } from '../utils/calc';
import { formatDateLong, todayISO } from '../utils/date';

export default function Dashboard() {
  const { data, deleteEntry } = useApp();
  const today = todayISO();
  const { calorieGoal, proteinGoal } = data.profile;

  const entries = useMemo(() => data.entries.filter((e) => e.date === today), [data.entries, today]);
  const totals = useMemo(() => sumMacros(entries), [entries]);
  const shares = macroShares(totals);
  const remaining = calorieGoal - totals.calories;

  const macros = [
    { key: 'protein', label: 'Bílkoviny', grams: totals.protein, share: shares.protein },
    { key: 'fat', label: 'Tuky', grams: totals.fat, share: shares.fat },
    { key: 'carbs', label: 'Sacharidy', grams: totals.carbs, share: shares.carbs },
  ] as const;

  return (
    <>
      <h1>Přehled</h1>
      <p className="muted">{formatDateLong(today)}</p>

      <div className="grid-2">
        <section className="card" aria-labelledby="kcal-title">
          <h2 id="kcal-title">Kalorie dnes</h2>
          <p className="big">
            {totals.calories} <span className="muted">/ {calorieGoal} kcal</span>
          </p>
          <ProgressBar value={totals.calories} max={calorieGoal} label="Příjem kalorií vůči cíli" />
          <p className={remaining < 0 ? 'error-text' : 'muted'}>
            {remaining >= 0
              ? `Zbývá ${remaining} kcal (${percentOf(totals.calories, calorieGoal)} % cíle).`
              : `Cíl překročen o ${-remaining} kcal.`}
          </p>
        </section>

        <section className="card" aria-labelledby="macro-title">
          <h2 id="macro-title">Makroživiny</h2>
          <div
            className="stack"
            role="img"
            aria-label={`Podíl na energii: bílkoviny ${shares.protein} %, tuky ${shares.fat} %, sacharidy ${shares.carbs} %`}
          >
            {macros.map((m) => (
              <span key={m.key} className={`seg seg-${m.key}`} style={{ width: `${m.share}%` }} />
            ))}
          </div>
          <ul className="macro-list">
            {macros.map((m) => (
              <li key={m.key}>
                <span className={`dot seg-${m.key}`} aria-hidden="true" />
                <span>{m.label}</span>
                <strong>{m.grams} g</strong>
                <span className="muted">{m.share} %</span>
              </li>
            ))}
          </ul>
          <p className="muted small">
            Bílkoviny: {totals.protein} / {proteinGoal} g
          </p>
          <ProgressBar value={totals.protein} max={proteinGoal} label="Příjem bílkovin vůči cíli" />
        </section>
      </div>

      <section className="card" aria-labelledby="today-title">
        <div className="row-between">
          <h2 id="today-title">Dnešní záznamy</h2>
          <Link className="btn" to="/add-entry">
            Přidat záznam
          </Link>
        </div>
        {entries.length === 0 ? (
          <p className="muted">Dnes zatím nic nezapsáno.</p>
        ) : (
          <EntryList entries={entries} onDelete={deleteEntry} showMeal />
        )}
      </section>
    </>
  );
}
