import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { LoanEmiCalculator, type LoanEmiCalculatorProps } from './components/LoanEmiCalculator'
import calculatorStyles from './components/LoanEmiCalculator.css?inline'
import { CURRENCIES, type CurrencyCode, type EmiBreakdown, type TenureUnit } from './utils/emi'

export const LOAN_EMI_TAG_NAME = 'loan-emi-calculator'

function parseNumberAttr(value: string | null): number | undefined {
  if (value === null || value.trim() === '') {
    return undefined
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function parseTenureUnitAttr(value: string | null): TenureUnit | undefined {
  return value === 'years' || value === 'months' ? value : undefined
}

function parseCurrencyAttr(value: string | null): CurrencyCode | undefined {
  if (!value) {
    return undefined
  }
  const upper = value.toUpperCase() as CurrencyCode
  return upper in CURRENCIES ? upper : undefined
}

/**
 * Native Custom Element wrapper (`<loan-emi-calculator>`) powered by React inside Shadow DOM.
 */
export class LoanEmiCalculatorElement extends HTMLElement {
  static observedAttributes = [
    'amount',
    'interest-rate',
    'tenure',
    'tenure-unit',
    'currency',
    'heading',
  ]

  private root: Root | null = null
  private mountPoint: HTMLDivElement | null = null

  connectedCallback() {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: 'open' })

      const styleEl = document.createElement('style')
      styleEl.textContent = calculatorStyles

      const container = document.createElement('div')
      shadow.append(styleEl, container)

      this.mountPoint = container
      this.root = createRoot(container)
    }

    this.renderComponent()
  }

  attributeChangedCallback() {
    if (this.root && this.mountPoint) {
      this.renderComponent()
    }
  }

  disconnectedCallback() {
    this.root?.unmount()
    this.root = null
    this.mountPoint = null
  }

  private getPropsFromAttributes(): LoanEmiCalculatorProps {
    return {
      initialAmount: parseNumberAttr(this.getAttribute('amount')),
      initialInterestRate: parseNumberAttr(this.getAttribute('interest-rate')),
      initialTenure: parseNumberAttr(this.getAttribute('tenure')),
      initialTenureUnit: parseTenureUnitAttr(this.getAttribute('tenure-unit')),
      initialCurrency: parseCurrencyAttr(this.getAttribute('currency')),
      heading: this.getAttribute('heading') ?? undefined,
      onChange: (breakdown: EmiBreakdown | null) => {
        this.dispatchEvent(
          new CustomEvent<EmiBreakdown | null>('emi-change', {
            detail: breakdown,
            bubbles: true,
            composed: true,
          }),
        )
      },
    }
  }

  private renderComponent() {
    if (!this.root) {
      return
    }
    const props = this.getPropsFromAttributes()
    const instanceKey = [
      props.initialAmount ?? '',
      props.initialInterestRate ?? '',
      props.initialTenure ?? '',
      props.initialTenureUnit ?? '',
      props.initialCurrency ?? '',
    ].join('|')

    this.root.render(
      <StrictMode>
        <LoanEmiCalculator key={instanceKey} {...props} />
      </StrictMode>,
    )
  }
}

export function registerLoanEmiWebComponent(tagName = LOAN_EMI_TAG_NAME): void {
  if (typeof window !== 'undefined' && 'customElements' in window) {
    if (!customElements.get(tagName)) {
      customElements.define(tagName, LoanEmiCalculatorElement)
    }
  }
}
