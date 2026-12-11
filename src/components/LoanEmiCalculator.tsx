import { useId, useMemo, useState } from 'react'
import {
  CURRENCY_SYMBOL,
  DEFAULT_LOAN_INPUT,
  LOAN_CONSTRAINTS,
  calculateEmi,
  convertTenureValue,
  formatCurrency,
  validateLoanInput,
  type LoanRawInput,
  type TenureUnit,
} from '../utils/emi'
import { LoanField } from './LoanField'
import './LoanEmiCalculator.css'

/**
 * Loan EMI Calculator component with synchronized sliders, input validation,
 * and live Monthly EMI + Total Interest output.
 */
export function LoanEmiCalculator() {
  const baseId = useId()
  const [inputs, setInputs] = useState<LoanRawInput>(DEFAULT_LOAN_INPUT)

  const validation = useMemo(() => validateLoanInput(inputs), [inputs])

  const breakdown = useMemo(
    () => (validation.parsed ? calculateEmi(validation.parsed) : null),
    [validation.parsed],
  )

  const tenureLimits = LOAN_CONSTRAINTS.tenure[inputs.tenureUnit]

  const handleFieldChange = (field: 'amount' | 'interestRate' | 'tenure', value: string) => {
    setInputs((prev) => ({ ...prev, [field]: value }))
  }

  const handleTenureUnitChange = (nextUnit: TenureUnit) => {
    setInputs((prev) => {
      if (prev.tenureUnit === nextUnit) {
        return prev
      }
      return {
        ...prev,
        tenureUnit: nextUnit,
        tenure: convertTenureValue(prev.tenure, prev.tenureUnit, nextUnit),
      }
    })
  }

  const handleReset = () => {
    setInputs(DEFAULT_LOAN_INPUT)
  }

  return (
    <section className="emi-card" aria-labelledby={`${baseId}-title`}>
      <header className="emi-header">
        <div className="emi-title-group">
          <h1 id={`${baseId}-title`}>Loan EMI Calculator</h1>
          <p className="emi-subtitle">
            Estimate your monthly installment and total interest payable
          </p>
        </div>

        <button type="button" className="emi-reset-btn" onClick={handleReset}>
          Reset
        </button>
      </header>

      <div className="emi-body">
        <form
          className="emi-inputs-pane"
          noValidate
          onSubmit={(event) => event.preventDefault()}
        >
          <LoanField
            id={`${baseId}-amount`}
            label="Loan Amount"
            value={inputs.amount}
            min={LOAN_CONSTRAINTS.amount.min}
            max={LOAN_CONSTRAINTS.amount.max}
            step={LOAN_CONSTRAINTS.amount.step}
            minLabel={formatCurrency(LOAN_CONSTRAINTS.amount.min)}
            maxLabel={formatCurrency(LOAN_CONSTRAINTS.amount.max)}
            prefix={CURRENCY_SYMBOL}
            error={validation.errors.amount}
            onChange={(value) => handleFieldChange('amount', value)}
          />

          <LoanField
            id={`${baseId}-rate`}
            label="Interest Rate (p.a.)"
            value={inputs.interestRate}
            min={LOAN_CONSTRAINTS.interestRate.min}
            max={LOAN_CONSTRAINTS.interestRate.max}
            step={LOAN_CONSTRAINTS.interestRate.step}
            minLabel={`${LOAN_CONSTRAINTS.interestRate.min}%`}
            maxLabel={`${LOAN_CONSTRAINTS.interestRate.max}%`}
            suffix="%"
            error={validation.errors.interestRate}
            onChange={(value) => handleFieldChange('interestRate', value)}
          />

          <LoanField
            id={`${baseId}-tenure`}
            label="Loan Tenure"
            value={inputs.tenure}
            min={tenureLimits.min}
            max={tenureLimits.max}
            step={tenureLimits.step}
            minLabel={`${tenureLimits.min} ${inputs.tenureUnit === 'years' ? 'yr' : 'mo'}`}
            maxLabel={`${tenureLimits.max} ${inputs.tenureUnit === 'years' ? 'yrs' : 'mos'}`}
            error={validation.errors.tenure}
            extraControl={
              <div className="emi-unit-toggle" role="group" aria-label="Tenure unit">
                <button
                  type="button"
                  className={`emi-unit-btn${inputs.tenureUnit === 'years' ? ' is-active' : ''}`}
                  aria-pressed={inputs.tenureUnit === 'years'}
                  onClick={() => handleTenureUnitChange('years')}
                >
                  Years
                </button>
                <button
                  type="button"
                  className={`emi-unit-btn${inputs.tenureUnit === 'months' ? ' is-active' : ''}`}
                  aria-pressed={inputs.tenureUnit === 'months'}
                  onClick={() => handleTenureUnitChange('months')}
                >
                  Months
                </button>
              </div>
            }
            onChange={(value) => handleFieldChange('tenure', value)}
          />
        </form>

        <aside className="emi-results-pane" aria-live="polite" aria-label="EMI Summary">
          <div className="emi-hero-metric">
            <span className="emi-hero-label">Monthly EMI</span>
            <p className="emi-hero-value">{breakdown ? formatCurrency(breakdown.monthlyEmi) : '--'}</p>
            <p className="emi-hero-caption">
              {breakdown
                ? `For ${breakdown.tenureMonths} monthly ${breakdown.tenureMonths === 1 ? 'installment' : 'installments'}`
                : 'Fix the highlighted input errors to view results'}
            </p>
          </div>

          <dl className="emi-summary-list">
            <div className="emi-summary-row">
              <dt>
                <span className="emi-dot is-principal" aria-hidden="true" />
                Principal Amount
              </dt>
              <dd>{breakdown ? formatCurrency(breakdown.principal) : '--'}</dd>
            </div>

            <div className="emi-summary-row is-interest">
              <dt>
                <span className="emi-dot is-interest" aria-hidden="true" />
                Total Interest
              </dt>
              <dd>{breakdown ? formatCurrency(breakdown.totalInterest) : '--'}</dd>
            </div>

            <div className="emi-summary-row is-total">
              <dt>Total Payment</dt>
              <dd>{breakdown ? formatCurrency(breakdown.totalPayment) : '--'}</dd>
            </div>
          </dl>

          {breakdown ? (
            <div className="emi-breakdown">
              <div className="emi-breakdown-bar" aria-hidden="true">
                <div
                  className="emi-bar-principal"
                  style={{ width: `${breakdown.principalPercent}%` }}
                />
                <div
                  className="emi-bar-interest"
                  style={{ width: `${breakdown.interestPercent}%` }}
                />
              </div>
              <div className="emi-breakdown-legend">
                <span>Principal {breakdown.principalPercent.toFixed(1)}%</span>
                <span>Interest {breakdown.interestPercent.toFixed(1)}%</span>
              </div>
            </div>
          ) : (
            <div className="emi-invalid-banner" role="status">
              Enter valid loan amount, interest rate, and tenure to calculate your EMI.
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}
