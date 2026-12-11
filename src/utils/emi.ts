export type TenureUnit = 'years' | 'months'
export type CurrencyCode = 'USD' | 'INR' | 'EUR'

export interface LoanRawInput {
  amount: string
  interestRate: string
  tenure: string
  tenureUnit: TenureUnit
}

export interface ValidatedLoanInput {
  amount: number
  interestRate: number
  tenure: number
  tenureUnit: TenureUnit
  tenureMonths: number
}

export interface LoanInputErrors {
  amount?: string
  interestRate?: string
  tenure?: string
}

export interface ValidationResult {
  isValid: boolean
  errors: LoanInputErrors
  parsed: ValidatedLoanInput | null
}

export interface EmiBreakdown {
  principal: number
  annualRate: number
  tenureMonths: number
  monthlyEmi: number
  totalInterest: number
  totalPayment: number
  principalPercent: number
  interestPercent: number
}

export interface CurrencyConfig {
  code: CurrencyCode
  locale: string
  symbol: string
  label: string
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', locale: 'en-US', symbol: '$', label: 'USD ($)' },
  INR: { code: 'INR', locale: 'en-IN', symbol: '₹', label: 'INR (₹)' },
  EUR: { code: 'EUR', locale: 'en-IE', symbol: '€', label: 'EUR (€)' },
}

export const LOAN_CONSTRAINTS = {
  amount: {
    min: 1_000,
    max: 100_000_000,
    step: 1_000,
    defaultValue: 500_000,
  },
  interestRate: {
    min: 0,
    max: 50,
    step: 0.1,
    defaultValue: 8.5,
  },
  tenure: {
    years: {
      min: 1,
      max: 40,
      step: 1,
      defaultValue: 5,
    },
    months: {
      min: 1,
      max: 480,
      step: 1,
      defaultValue: 60,
    },
  },
} as const

export const DEFAULT_LOAN_INPUT: LoanRawInput = {
  amount: String(LOAN_CONSTRAINTS.amount.defaultValue),
  interestRate: String(LOAN_CONSTRAINTS.interestRate.defaultValue),
  tenure: String(LOAN_CONSTRAINTS.tenure.years.defaultValue),
  tenureUnit: 'years',
}

const currencyFormatterCache = new Map<CurrencyCode, Intl.NumberFormat>()

/**
 * Formats a numeric amount into a localized currency string using cached Intl formatters.
 */
export function formatCurrency(value: number, currency: CurrencyCode): string {
  if (!Number.isFinite(value)) {
    return '--'
  }

  let formatter = currencyFormatterCache.get(currency)
  if (!formatter) {
    const config = CURRENCIES[currency]
    formatter = new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
    currencyFormatterCache.set(currency, formatter)
  }

  return formatter.format(value)
}

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') {
    return null
  }
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

/**
 * Validates raw string loan inputs and returns field-level errors plus parsed numeric values.
 */
export function validateLoanInput(input: LoanRawInput): ValidationResult {
  const errors: LoanInputErrors = {}

  const amount = parseFiniteNumber(input.amount)
  if (input.amount.trim() === '') {
    errors.amount = 'Loan amount is required.'
  } else if (amount === null) {
    errors.amount = 'Enter a valid numeric loan amount.'
  } else if (amount < LOAN_CONSTRAINTS.amount.min) {
    errors.amount = `Loan amount must be at least ${LOAN_CONSTRAINTS.amount.min.toLocaleString('en-US')}.`
  } else if (amount > LOAN_CONSTRAINTS.amount.max) {
    errors.amount = `Loan amount cannot exceed ${LOAN_CONSTRAINTS.amount.max.toLocaleString('en-US')}.`
  }

  const interestRate = parseFiniteNumber(input.interestRate)
  if (input.interestRate.trim() === '') {
    errors.interestRate = 'Interest rate is required.'
  } else if (interestRate === null) {
    errors.interestRate = 'Enter a valid numeric interest rate.'
  } else if (interestRate < LOAN_CONSTRAINTS.interestRate.min) {
    errors.interestRate = 'Interest rate cannot be negative.'
  } else if (interestRate > LOAN_CONSTRAINTS.interestRate.max) {
    errors.interestRate = `Interest rate cannot exceed ${LOAN_CONSTRAINTS.interestRate.max}%.`
  }

  const tenure = parseFiniteNumber(input.tenure)
  const tenureLimits = LOAN_CONSTRAINTS.tenure[input.tenureUnit]
  let tenureMonths = 0

  if (input.tenure.trim() === '') {
    errors.tenure = 'Loan tenure is required.'
  } else if (tenure === null) {
    errors.tenure = 'Enter a valid numeric tenure.'
  } else if (tenure < tenureLimits.min) {
    errors.tenure = `Tenure must be at least ${tenureLimits.min} ${input.tenureUnit === 'years' ? 'year' : 'month'}.`
  } else if (tenure > tenureLimits.max) {
    errors.tenure = `Tenure cannot exceed ${tenureLimits.max} ${input.tenureUnit}.`
  } else if (input.tenureUnit === 'months' && !Number.isInteger(tenure)) {
    errors.tenure = 'Tenure in months must be a whole number.'
  } else if (input.tenureUnit === 'years' && !Number.isInteger(Math.round(tenure * 12 * 1e6) / 1e6)) {
    errors.tenure = 'Tenure in years must align to whole months (e.g., 5 or 2.5).'
  } else {
    tenureMonths = input.tenureUnit === 'years' ? Math.round(tenure * 12) : tenure
  }

  const isValid =
    errors.amount === undefined &&
    errors.interestRate === undefined &&
    errors.tenure === undefined

  if (!isValid || amount === null || interestRate === null || tenure === null) {
    return { isValid: false, errors, parsed: null }
  }

  return {
    isValid: true,
    errors,
    parsed: {
      amount,
      interestRate,
      tenure,
      tenureUnit: input.tenureUnit,
      tenureMonths,
    },
  }
}

/**
 * Computes Monthly EMI, Total Interest, and Total Payment using the standard
 * reducing-balance formula, handling 0% interest cleanly.
 */
export function calculateEmi(input: ValidatedLoanInput): EmiBreakdown {
  const { amount, interestRate, tenureMonths } = input

  let monthlyEmi: number
  if (interestRate === 0) {
    monthlyEmi = amount / tenureMonths
  } else {
    const monthlyRate = interestRate / 12 / 100
    const factor = Math.pow(1 + monthlyRate, tenureMonths)
    monthlyEmi = (amount * monthlyRate * factor) / (factor - 1)
  }

  const totalPayment = monthlyEmi * tenureMonths
  const totalInterest = Math.max(0, totalPayment - amount)
  const principalPercent = totalPayment > 0 ? (amount / totalPayment) * 100 : 100
  const interestPercent = Math.max(0, 100 - principalPercent)

  return {
    principal: amount,
    annualRate: interestRate,
    tenureMonths,
    monthlyEmi,
    totalInterest,
    totalPayment,
    principalPercent,
    interestPercent,
  }
}

/**
 * Converts a tenure string when switching between years and months, preserving valid input.
 */
export function convertTenureValue(rawTenure: string, from: TenureUnit, to: TenureUnit): string {
  if (from === to) {
    return rawTenure
  }

  const parsed = parseFiniteNumber(rawTenure)
  if (parsed === null || parsed <= 0) {
    return String(LOAN_CONSTRAINTS.tenure[to].defaultValue)
  }

  if (from === 'years' && to === 'months') {
    const months = Math.min(
      LOAN_CONSTRAINTS.tenure.months.max,
      Math.max(LOAN_CONSTRAINTS.tenure.months.min, Math.round(parsed * 12)),
    )
    return String(months)
  }

  const years = Math.min(
    LOAN_CONSTRAINTS.tenure.years.max,
    Math.max(LOAN_CONSTRAINTS.tenure.years.min, Math.round((parsed / 12) * 10) / 10),
  )
  return String(years)
}
