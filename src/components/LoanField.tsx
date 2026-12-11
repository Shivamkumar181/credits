import type { CSSProperties, ReactNode } from 'react'

interface LoanFieldProps {
  id: string
  label: string
  value: string
  min: number
  max: number
  step: number
  minLabel: string
  maxLabel: string
  prefix?: string
  suffix?: string
  error?: string
  extraControl?: ReactNode
  onChange: (nextValue: string) => void
}

/** Reusable numeric + range slider field with inline validation. */
export function LoanField({
  id,
  label,
  value,
  min,
  max,
  step,
  minLabel,
  maxLabel,
  prefix,
  suffix,
  error,
  extraControl,
  onChange,
}: LoanFieldProps) {
  const errorId = `${id}-error`
  const numericValue = Number(value)
  const sliderValue = Number.isFinite(numericValue) ? Math.min(max, Math.max(min, numericValue)) : min

  return (
    <div className="emi-field">
      <div className="emi-field-header">
        <label className="emi-field-label" htmlFor={id}>
          {label}
        </label>

        <div className="emi-field-controls">
          {extraControl}
          <div className={`emi-input-box${error ? ' is-error' : ''}`}>
            {prefix && (
              <span className="emi-affix" aria-hidden="true">
                {prefix}
              </span>
            )}
            <input
              id={id}
              className="emi-number-input"
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step={step}
              value={value}
              style={{ '--input-ch': Math.max(2.5, value.length + 0.5) } as CSSProperties}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => onChange(e.target.value)}
            />
            {suffix && (
              <span className="emi-affix" aria-hidden="true">
                {suffix}
              </span>
            )}
          </div>
        </div>
      </div>

      <input
        className="emi-slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={sliderValue}
        aria-label={`${label} slider`}
        onChange={(e) => onChange(e.target.value)}
      />

      <div className="emi-range-bounds" aria-hidden="true">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>

      {error && (
        <p id={errorId} className="emi-error-text" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
