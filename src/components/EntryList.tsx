import { MEAL_LABELS } from '../constants';
import type { Entry } from '../types';

interface Props {
  entries: Entry[];
  onDelete: (id: string) => void;
  showMeal?: boolean;
}

export default function EntryList({ entries, onDelete, showMeal = false }: Props) {
  return (
    <ul className="entry-list">
      {entries.map((e) => (
        <li key={e.id} className="entry">
          <div className="entry-main">
            <strong>{e.name}</strong>
            <span className="muted">
              {showMeal && `${MEAL_LABELS[e.meal]} · `}
              {e.grams} g · B {e.protein} g · T {e.fat} g · S {e.carbs} g
            </span>
          </div>
          <div className="entry-side">
            <span className="kcal">{e.calories} kcal</span>
            <button
              type="button"
              className="btn btn-icon btn-danger"
              aria-label={`Smazat záznam ${e.name}`}
              onClick={() => onDelete(e.id)}
            >
              ✕
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
