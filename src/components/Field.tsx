interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  suffix?: string;
  type?: 'text' | 'date';
  inputMode?: 'text' | 'decimal';
  required?: boolean;
  placeholder?: string;
}

/** Popisek + vstup + chybová hláška (propojeno přes aria-describedby). */
export default function Field({
  id,
  label,
  value,
  onChange,
  error,
  suffix,
  type = 'text',
  inputMode,
  required,
  placeholder,
}: Props) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <div className="input-wrap">
        <input
          id={id}
          name={id}
          type={type}
          inputMode={inputMode}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        {suffix && <span className="suffix">{suffix}</span>}
      </div>
      {error && (
        <p className="error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
