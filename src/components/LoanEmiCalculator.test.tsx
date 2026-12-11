import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LOAN_EMI_TAG_NAME, registerLoanEmiWebComponent } from '../web-component'
import { LoanEmiCalculator } from './LoanEmiCalculator'

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

describe('LoanEmiCalculator', () => {
  it('renders default EMI and total interest outputs', () => {
    render(<LoanEmiCalculator />)

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$10,258.27')
    expect(screen.getByTestId('principal-amount')).toHaveTextContent('$500,000')
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$115,495.94')
  })

  it('updates outputs when inputs change and handles validation errors', () => {
    render(<LoanEmiCalculator initialAmount={100000} initialInterestRate={12} initialTenure={1} />)

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$8,884.88')
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$6,618.55')

    const amountInput = screen.getByLabelText('Loan Amount')
    fireEvent.change(amountInput, { target: { value: '100' } })

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 1,000/i)
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('--')
    expect(screen.getByTestId('total-interest')).toHaveTextContent('--')

    fireEvent.change(amountInput, { target: { value: '200000' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$17,769.76')
  })

  it('switches tenure unit and currency, and resets cleanly', () => {
    render(<LoanEmiCalculator />)

    fireEvent.click(screen.getByRole('button', { name: 'Months' }))
    expect(screen.getByLabelText('Loan Tenure')).toHaveValue(60)

    fireEvent.change(screen.getByLabelText('Currency'), { target: { value: 'INR' } })
    expect(screen.getByTestId('monthly-emi').textContent).toContain('₹')

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByLabelText('Loan Tenure')).toHaveValue(5)
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$10,258.27')
  })
})

describe('loan-emi-calculator Web Component', () => {
  it('mounts in Shadow DOM and emits emi-change events', async () => {
    registerLoanEmiWebComponent()
    const onEmiChange = vi.fn()

    const el = document.createElement(LOAN_EMI_TAG_NAME)
    el.setAttribute('amount', '100000')
    el.setAttribute('interest-rate', '12')
    el.setAttribute('tenure', '12')
    el.setAttribute('tenure-unit', 'months')
    el.addEventListener('emi-change', onEmiChange)

    document.body.appendChild(el)

    expect(el.shadowRoot).not.toBeNull()
    await waitFor(() => {
      expect(el.shadowRoot?.querySelector('[data-testid="monthly-emi"]')?.textContent).toBe(
        '$8,884.88',
      )
      expect(onEmiChange).toHaveBeenCalled()
    })
  })
})
