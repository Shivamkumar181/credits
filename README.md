# Loan EMI Calculator

A clean, responsive Loan EMI Calculator built with **React**, **TypeScript**, and **Vite**.

## Features

- **Inputs**: Loan Amount, Annual Interest Rate (`%`), and Loan Tenure (with **Years** / **Months** toggle) using synchronized numeric inputs and range sliders.
- **Validation**: Real-time validation for empty, non-numeric, negative, out-of-range, and fractional-month values with accessible inline error messages.
- **Outputs**: Live **Monthly EMI**, **Principal Amount**, **Total Interest**, **Total Payment**, and a principal-vs-interest breakdown bar (supports `0%` interest cleanly).

## EMI Formula

$$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}$$

Where $P$ is the principal loan amount, $r = \frac{\text{annualRate}}{12 \times 100}$ is the monthly interest rate, and $n$ is the tenure in months (for $r = 0$, $\text{EMI} = \frac{P}{n}$).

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
| `npm run preview` | Preview the production build locally |

## Project Structure

```text
src/
├── components/
│   ├── LoanEmiCalculator.tsx  # Main calculator component
│   ├── LoanEmiCalculator.css  # Component styles
│   └── LoanField.tsx          # Reusable numeric + slider input field
├── utils/
│   └── emi.ts                 # EMI formula, validation, and formatting
├── App.tsx                    # App shell
├── index.css                  # Global styles
└── main.tsx                   # React entry point
```
