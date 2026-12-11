import type { ReactNode } from 'react'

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

/**
 * Reusable numeric + range slider field with inline validation feedback.
 */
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
  const sliderId = `${id}-slider`
  const numericValue = Number(value)
  const clampedSliderValue = Number.isFinite(numericValue)
    ? Math.min(max, Math.max(min, numericValue))
    : min

  return (
    <div className="emi-field">
      <div className="emi-field-header">
        <label className="emi-field-label" htmlFor={id}>
          {label}
        </label>

        <div className="emi-field-controls">
          {extraControl}
          <div className={`emi-input-box${error ? ' is-error' : ''}`}>
            {prefix ? (
              <span className="emi-affix" aria-hidden="true">
                {prefix}
              </span>
            ) : null}
            <input
              id={id}
              className="emi-number-input"
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step={step}
              value={value}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => onChange(event.target.value)}
            />
            {suffix ? (
              <span className="emi-affix" aria-hidden="true">
                {suffix}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <input
        id={sliderId}
        className="emi-slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={clampedSliderValue}
        aria-label={`${label} slider`}
        onChange={(event) => onChange(event.target.value)}
      />

      <div className="emi-range-bounds" aria-hidden="true">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>

      {error ? (
        <p id={errorId} className="emi-error-text" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
