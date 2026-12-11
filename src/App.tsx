import { LoanEmiCalculator } from './components/LoanEmiCalculator'

export function App() {
  return (
    <main className="app-shell">
      <LoanEmiCalculator />
      <p className="app-footer">
        Available both as a React component <code>&lt;LoanEmiCalculator /&gt;</code> and a native
        Web Component <code>&lt;loan-emi-calculator&gt;</code>.
      </p>
    </main>
  )
}

export default App
