import { describe, expect, it } from 'vitest'
import {
  DEFAULT_LOAN_INPUT,
  calculateEmi,
  convertTenureValue,
  formatCurrency,
  validateLoanInput,
} from './emi'

describe('validateLoanInput', () => {
  it('accepts valid default inputs', () => {
    const result = validateLoanInput(DEFAULT_LOAN_INPUT)
    expect(result.isValid).toBe(true)
    expect(result.errors).toEqual({})
    expect(result.parsed).toEqual({
      amount: 500_000,
      interestRate: 8.5,
      tenure: 5,
      tenureUnit: 'years',
      tenureMonths: 60,
    })
  })

  it('rejects empty fields with clear messages', () => {
    const result = validateLoanInput({
      amount: '',
      interestRate: ' ',
      tenure: '',
      tenureUnit: 'years',
    })

    expect(result.isValid).toBe(false)
    expect(result.parsed).toBeNull()
    expect(result.errors.amount).toMatch(/required/i)
    expect(result.errors.interestRate).toMatch(/required/i)
    expect(result.errors.tenure).toMatch(/required/i)
  })

  it('rejects out-of-range and malformed values', () => {
    const result = validateLoanInput({
      amount: '500',
      interestRate: '-1',
      tenure: '45',
      tenureUnit: 'years',
    })

    expect(result.isValid).toBe(false)
    expect(result.errors.amount).toMatch(/at least/i)
    expect(result.errors.interestRate).toMatch(/negative/i)
    expect(result.errors.tenure).toMatch(/exceed/i)
  })

  it('rejects fractional months and unaligned fractional years', () => {
    const fractionalMonths = validateLoanInput({
      amount: '100000',
      interestRate: '8',
      tenure: '12.5',
      tenureUnit: 'months',
    })
    expect(fractionalMonths.isValid).toBe(false)
    expect(fractionalMonths.errors.tenure).toMatch(/whole number/i)

    const unalignedYears = validateLoanInput({
      amount: '100000',
      interestRate: '8',
      tenure: '1.3',
      tenureUnit: 'years',
    })
    expect(unalignedYears.isValid).toBe(false)
    expect(unalignedYears.errors.tenure).toMatch(/whole months/i)

    const halfYear = validateLoanInput({
      amount: '100000',
      interestRate: '8',
      tenure: '2.5',
      tenureUnit: 'years',
    })
    expect(halfYear.isValid).toBe(true)
    expect(halfYear.parsed?.tenureMonths).toBe(30)
  })
})

describe('calculateEmi', () => {
  it('computes monthly EMI and total interest accurately', () => {
    const result = calculateEmi({
      amount: 100_000,
      interestRate: 12,
      tenure: 1,
      tenureUnit: 'years',
      tenureMonths: 12,
    })

    expect(result.monthlyEmi).toBeCloseTo(8884.88, 2)
    expect(result.totalPayment).toBeCloseTo(106618.55, 2)
    expect(result.totalInterest).toBeCloseTo(6618.55, 2)
    expect(result.principalPercent + result.interestPercent).toBeCloseTo(100, 6)
  })

  it('handles zero percent interest without NaN', () => {
    const result = calculateEmi({
      amount: 120_000,
      interestRate: 0,
      tenure: 12,
      tenureUnit: 'months',
      tenureMonths: 12,
    })

    expect(result.monthlyEmi).toBe(10_000)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPayment).toBe(120_000)
    expect(result.principalPercent).toBe(100)
    expect(result.interestPercent).toBe(0)
  })
})

describe('convertTenureValue & formatCurrency', () => {
  it('converts between years and months', () => {
    expect(convertTenureValue('5', 'years', 'months')).toBe('60')
    expect(convertTenureValue('30', 'months', 'years')).toBe('2.5')
  })

  it('formats currencies cleanly and handles non-finite numbers', () => {
    expect(formatCurrency(10258.27, 'USD')).toBe('$10,258.27')
    expect(formatCurrency(Number.NaN, 'USD')).toBe('--')
  })
})
