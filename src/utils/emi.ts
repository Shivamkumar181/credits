export type TenureUnit = 'years' | 'months'

export interface LoanRawInput {
  amount: string
  interestRate: string
  tenure: string
  tenureUnit: TenureUnit
}

export interface LoanInputErrors {
  amount?: string
  interestRate?: string
  tenure?: string
}

export interface EmiBreakdown {
  principal: number
  tenureMonths: number
  monthlyEmi: number
  totalInterest: number
  totalPayment: number
  principalPercent: number
  interestPercent: number
}

export const LOAN_CONSTRAINTS = {
  amount: { min: 1_000, max: 100_000_000, step: 1_000 },
  interestRate: { min: 0, max: 50, step: 0.1 },
  tenure: {
    years: { min: 1, max: 40, step: 1 },
    months: { min: 1, max: 480, step: 1 },
  },
} as const

export const DEFAULT_LOAN_INPUT: LoanRawInput = {
  amount: '500000',
  interestRate: '8.5',
  tenure: '5',
  tenureUnit: 'years',
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export const formatCurrency = (value: number): string =>
  Number.isFinite(value) ? currencyFormatter.format(value) : '--'

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

function parseRange(
  raw: string,
  label: string,
  min: number,
  max: number,
  unitSuffix = '',
): { value: number | null; error?: string } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { value: null, error: `${label} is required.` }
  }

  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) {
    return { value: null, error: `Enter a valid numeric ${label.toLowerCase()}.` }
  }
  if (parsed < min) {
    return {
      value: null,
      error:
        min === 0
          ? `${label} cannot be negative.`
          : `${label} must be at least ${min.toLocaleString('en-US')}${unitSuffix}.`,
    }
  }
  if (parsed > max) {
    return {
      value: null,
      error: `${label} cannot exceed ${max.toLocaleString('en-US')}${unitSuffix}.`,
    }
  }

  return { value: parsed }
}

/** Validates raw inputs and returns field errors plus parsed numbers when valid. */
export function validateLoanInput(input: LoanRawInput) {
  const errors: LoanInputErrors = {}
  const tenureLimits = LOAN_CONSTRAINTS.tenure[input.tenureUnit]

  const amount = parseRange(
    input.amount,
    'Loan amount',
    LOAN_CONSTRAINTS.amount.min,
    LOAN_CONSTRAINTS.amount.max,
  )
  const rate = parseRange(
    input.interestRate,
    'Interest rate',
    LOAN_CONSTRAINTS.interestRate.min,
    LOAN_CONSTRAINTS.interestRate.max,
    '%',
  )
  const tenure = parseRange(
    input.tenure,
    'Tenure',
    tenureLimits.min,
    tenureLimits.max,
    ` ${input.tenureUnit}`,
  )

  if (amount.error) errors.amount = amount.error
  if (rate.error) errors.interestRate = rate.error
  if (tenure.error) {
    errors.tenure = tenure.error
  } else if (tenure.value !== null) {
    if (input.tenureUnit === 'months' && !Number.isInteger(tenure.value)) {
      errors.tenure = 'Tenure in months must be a whole number.'
    } else if (
      input.tenureUnit === 'years' &&
      !Number.isInteger(Math.round(tenure.value * 12 * 1e6) / 1e6)
    ) {
      errors.tenure = 'Tenure in years must align to whole months (e.g., 5 or 2.5).'
    }
  }

  if (
    errors.amount ||
    errors.interestRate ||
    errors.tenure ||
    amount.value === null ||
    rate.value === null ||
    tenure.value === null
  ) {
    return { errors, parsed: null }
  }

  return {
    errors,
    parsed: {
      amount: amount.value,
      interestRate: rate.value,
      tenureMonths:
        input.tenureUnit === 'years' ? Math.round(tenure.value * 12) : tenure.value,
    },
  }
}

/** Computes Monthly EMI, Total Interest, and Total Payment (including 0% interest). */
export function calculateEmi(
  amount: number,
  interestRate: number,
  tenureMonths: number,
): EmiBreakdown {
  const monthlyRate = interestRate / 12 / 100
  const factor = (1 + monthlyRate) ** tenureMonths
  const monthlyEmi =
    interestRate === 0
      ? amount / tenureMonths
      : (amount * monthlyRate * factor) / (factor - 1)

  const totalPayment = monthlyEmi * tenureMonths
  const totalInterest = Math.max(0, totalPayment - amount)
  const principalPercent = totalPayment > 0 ? (amount / totalPayment) * 100 : 100

  return {
    principal: amount,
    tenureMonths,
    monthlyEmi,
    totalInterest,
    totalPayment,
    principalPercent,
    interestPercent: Math.max(0, 100 - principalPercent),
  }
}

/** Converts tenure when switching between years and months. */
export function convertTenureValue(rawTenure: string, from: TenureUnit, to: TenureUnit): string {
  if (from === to) return rawTenure

  const parsed = Number(rawTenure.trim())
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return to === 'years' ? '5' : '60'
  }

  const { min, max } = LOAN_CONSTRAINTS.tenure[to]
  const converted =
    from === 'years' ? Math.round(parsed * 12) : Math.round((parsed / 12) * 10) / 10
  return String(clamp(converted, min, max))
}
