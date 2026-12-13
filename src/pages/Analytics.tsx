import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WEEKDAYS } from '../constants';
import { useApp } from '../context/AppContext';
import { averageCaloriesByWeekday, kgToLb, round1, weightsInRange } from '../utils/calc';
import { formatDateShort, todayISO } from '../utils/date';

const TICK = { fill: 'var(--muted)', fontSize: 12 };
const TOOLTIP_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
};

export default function Analytics() {
  const { data } = useApp();
  const { units, targetWeight, calorieGoal } = data.profile;
  const [range, setRange] = useState<14 | 30>(14);
  const unitLabel = units === 'metric' ? 'kg' : 'lb';
  const toDisplay = (kg: number) => round1(units === 'metric' ? kg : kgToLb(kg));

  const weightData = useMemo(
    () =>
      weightsInRange(data.weights, range, todayISO()).map((w) => ({
        date: formatDateShort(w.date),
        weight: units === 'metric' ? round1(w.weight) : round1(kgToLb(w.weight)),
      })),
    [data.weights, range, units],
  );

  const weekdayData = useMemo(
    () => averageCaloriesByWeekday(data.entries).map((kcal, i) => ({ day: WEEKDAYS[i], kcal })),
    [data.entries],
  );
  const hasCalories = weekdayData.some((d) => d.kcal > 0);

  return (
    <>
      <h1>Statistiky a grafy</h1>

      <section className="card" aria-labelledby="weight-title">
        <div className="row-between">
          <h2 id="weight-title">Vývoj hmotnosti</h2>
          <div className="segmented" role="group" aria-label="Období grafu">
            <button type="button" aria-pressed={range === 14} onClick={() => setRange(14)}>
              14 dní
            </button>
            <button type="button" aria-pressed={range === 30} onClick={() => setRange(30)}>
              30 dní
            </button>
          </div>
        </div>

        {weightData.length === 0 ? (
          <p className="muted">
            V tomto období nejsou žádné záznamy hmotnosti. Zapište ji v sekci Profil, nebo tam načtěte
            ukázková data.
          </p>
        ) : (
          <div className="chart" role="img" aria-label={`Čárový graf hmotnosti za posledních ${range} dní v ${unitLabel}`}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weightData} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={TICK} />
                <YAxis tick={TICK} domain={['dataMin - 1', 'dataMax + 1']} unit={` ${unitLabel}`} width={64} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v} ${unitLabel}`, 'Hmotnost']} />
                <ReferenceLine
                  y={toDisplay(targetWeight)}
                  stroke="var(--fat)"
                  strokeDasharray="6 4"
                  ifOverflow="extendDomain"
                  label={{ value: 'Cíl', fill: 'var(--muted)', position: 'insideTopRight' }}
                />
                <Line type="monotone" dataKey="weight" name="Hmotnost" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="card" aria-labelledby="weekday-title">
        <h2 id="weekday-title">Průměrný příjem kalorií podle dne v týdnu</h2>
        {!hasCalories ? (
          <p className="muted">Zatím není z čeho počítat – přidejte nějaké záznamy jídel.</p>
        ) : (
          <div className="chart" role="img" aria-label="Sloupcový graf průměrných kalorií podle dne v týdnu">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weekdayData} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={TICK} />
                <YAxis tick={TICK} width={56} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: 'var(--track)' }}
                  formatter={(v: number) => [`${v} kcal`, 'Průměr']}
                />
                <ReferenceLine
                  y={calorieGoal}
                  stroke="var(--fat)"
                  strokeDasharray="6 4"
                  ifOverflow="extendDomain"
                  label={{ value: 'Cíl', fill: 'var(--muted)', position: 'insideTopRight' }}
                />
                <Bar dataKey="kcal" name="Průměr" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </>
  );
}
