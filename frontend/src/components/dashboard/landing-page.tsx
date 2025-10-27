import { Hero } from '../layout/hero'
import { PricePanel } from './price-panel'
import { ContractBalances } from './contract-balances'

export function LandingPage() {
  return (
    <div>
      <Hero />
      <section id="learn-more" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 grid gap-12 md:grid-cols-2">
          <div className="space-y-6">
            <h2 className="text-3xl font-semibold text-slate">Why TCU29</h2>
            <p className="text-slate/70">
              TCU29 represents a copper-backed RWA token. Our swap contract enforces guardian-managed fees,
              rescue controls, and treasury distribution ensuring transparent operations on BSC.
            </p>
            <p className="text-slate/70">
              Role-aware access means only designated managers can withdraw liquidity while guardians control
              emergency actions like fee updates and token rescues.
            </p>
          </div>
          <div className="space-y-6">
            <PricePanel />
            <ContractBalances />
          </div>
        </div>
      </section>
    </div>
  )
}

