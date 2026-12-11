# Loan EMI Calculator

A clean, accessible Loan EMI Calculator built with **React**, **TypeScript**, and **Vite**. It works both as a standard React component (`<LoanEmiCalculator />`) and as a Shadow DOM–encapsulated Web Component (`<loan-emi-calculator>`).

## Features

- **Inputs**: Loan Amount, Annual Interest Rate (`%`), and Loan Tenure (toggleable between **Years** and **Months**) with synchronized numeric inputs and range sliders.
- **Input Validation**: Real-time field validation for empty, non-numeric, negative, out-of-range, and fractional-month inputs with accessible `aria-invalid` / `role="alert"` messages.
- **Outputs**: Live **Monthly EMI**, **Principal Amount**, **Total Interest**, **Total Payment**, and a principal-vs-interest visual breakdown bar.
- **Zero-Interest Support**: Accurately computes `EMI = P / n` when interest rate is `0%`.
- **Multi-Currency Formatting**: Switch between `USD ($)`, `INR (₹)`, and `EUR (€)`.
- **Dual Usage**: Import as a React component or mount `<loan-emi-calculator>` in any HTML page.

## EMI Formula

$$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}$$

Where $P$ is principal loan amount, $r = \frac{\text{annualRate}}{12 \times 100}$ is the monthly interest rate, and $n$ is the tenure in months (for $r = 0$, $\text{EMI} = \frac{P}{n}$).

## Quick Start

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build production bundle |
| `npm run lint` | Run `oxlint` static checks |
| `npm test` | Run Vitest unit & component tests |
| `npm run preview` | Preview the production build locally |

## Usage

### As a React Component

```tsx
import { LoanEmiCalculator } from './src'

export function Example() {
  return (
    <LoanEmiCalculator
      initialAmount={500000}
      initialInterestRate={8.5}
      initialTenure={5}
      initialTenureUnit="years"
      initialCurrency="USD"
      onChange={(breakdown) => console.log(breakdown)}
    />
  )
}
```

### As a Native Web Component

```html
<loan-emi-calculator
  amount="500000"
  interest-rate="8.5"
  tenure="5"
  tenure-unit="years"
  currency="USD"
></loan-emi-calculator>

<script type="module">
  import { registerLoanEmiWebComponent } from './src/web-component'
  registerLoanEmiWebComponent()

  document
    .querySelector('loan-emi-calculator')
    .addEventListener('emi-change', (e) => console.log(e.detail))
</script>
```

## Project Structure

```text
src/
├── components/
│   ├── LoanEmiCalculator.tsx      # Main calculator UI & state
│   ├── LoanEmiCalculator.css      # Shared styles (React + Shadow DOM)
│   ├── LoanField.tsx              # Reusable numeric + slider input field
│   └── LoanEmiCalculator.test.tsx # Component & Web Component tests
├── utils/
│   ├── emi.ts                     # EMI math, validation & currency helpers
│   └── emi.test.ts                # Unit tests for math & validation
├── web-component.tsx              # <loan-emi-calculator> Custom Element wrapper
├── App.tsx                        # Demo application shell
├── index.ts                       # Public exports
└── main.tsx                       # App entry & custom element registration
```
