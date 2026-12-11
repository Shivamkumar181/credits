import { useEffect, useId, useMemo, useState } from 'react'
import {
  CURRENCIES,
  DEFAULT_LOAN_INPUT,
  LOAN_CONSTRAINTS,
  calculateEmi,
  convertTenureValue,
  formatCurrency,
  validateLoanInput,
  type CurrencyCode,
  type EmiBreakdown,
  type LoanRawInput,
  type TenureUnit,
} from '../utils/emi'
import { LoanField } from './LoanField'
import './LoanEmiCalculator.css'

export interface LoanEmiCalculatorProps {
  initialAmount?: number
  initialInterestRate?: number
  initialTenure?: number
  initialTenureUnit?: TenureUnit
  initialCurrency?: CurrencyCode
  heading?: string
  onChange?: (breakdown: EmiBreakdown | null) => void
}

function buildInitialState(props: LoanEmiCalculatorProps): LoanRawInput {
  return {
    amount:
      props.initialAmount !== undefined
        ? String(props.initialAmount)
        : DEFAULT_LOAN_INPUT.amount,
    interestRate:
      props.initialInterestRate !== undefined
        ? String(props.initialInterestRate)
        : DEFAULT_LOAN_INPUT.interestRate,
    tenure:
      props.initialTenure !== undefined
        ? String(props.initialTenure)
        : DEFAULT_LOAN_INPUT.tenure,
    tenureUnit: props.initialTenureUnit ?? DEFAULT_LOAN_INPUT.tenureUnit,
  }
}

/**
 * Interactive Loan EMI Calculator component with synchronized sliders,
 * validation feedback, and real-time monthly EMI & total interest breakdown.
 */
export function LoanEmiCalculator({
  initialAmount,
  initialInterestRate,
  initialTenure,
  initialTenureUnit,
  initialCurrency = 'USD',
  heading = 'Loan EMI Calculator',
  onChange,
}: LoanEmiCalculatorProps) {
  const baseId = useId()
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency)
  const [inputs, setInputs] = useState<LoanRawInput>(() =>
    buildInitialState({
      initialAmount,
      initialInterestRate,
      initialTenure,
      initialTenureUnit,
    }),
  )

  const validation = useMemo(() => validateLoanInput(inputs), [inputs])

  const breakdown = useMemo(
    () => (validation.parsed ? calculateEmi(validation.parsed) : null),
    [validation.parsed],
  )

  useEffect(() => {
    onChange?.(breakdown)
  }, [breakdown, onChange])

  const currencyMeta = CURRENCIES[currency]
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
    setInputs(
      buildInitialState({
        initialAmount,
        initialInterestRate,
        initialTenure,
        initialTenureUnit,
      }),
    )
    setCurrency(initialCurrency)
  }

  return (
    <section className="emi-card" aria-labelledby={`${baseId}-title`}>
      <header className="emi-header">
        <div className="emi-title-group">
          <h2 id={`${baseId}-title`}>{heading}</h2>
          <p className="emi-subtitle">
            Estimate your monthly installment and total interest payable
          </p>
        </div>

        <div className="emi-header-actions">
          <select
            className="emi-currency-select"
            aria-label="Currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value as CurrencyCode)}
          >
            {Object.values(CURRENCIES).map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>

          <button type="button" className="emi-reset-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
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
            minLabel={formatCurrency(LOAN_CONSTRAINTS.amount.min, currency)}
            maxLabel={formatCurrency(LOAN_CONSTRAINTS.amount.max, currency)}
            prefix={currencyMeta.symbol}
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
            <p className="emi-hero-value" data-testid="monthly-emi">
              {breakdown ? formatCurrency(breakdown.monthlyEmi, currency) : '--'}
            </p>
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
              <dd data-testid="principal-amount">
                {breakdown ? formatCurrency(breakdown.principal, currency) : '--'}
              </dd>
            </div>

            <div className="emi-summary-row is-interest">
              <dt>
                <span className="emi-dot is-interest" aria-hidden="true" />
                Total Interest
              </dt>
              <dd data-testid="total-interest">
                {breakdown ? formatCurrency(breakdown.totalInterest, currency) : '--'}
              </dd>
            </div>

            <div className="emi-summary-row is-total">
              <dt>Total Payment</dt>
              <dd data-testid="total-payment">
                {breakdown ? formatCurrency(breakdown.totalPayment, currency) : '--'}
              </dd>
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
