interface Props {
  value: number;
  max: number;
  label: string;
}

export default function ProgressBar({ value, max, label }: Props) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const over = max > 0 && value > max;
  return (
    <div
      className={`progress${over ? ' over' : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
    >
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
