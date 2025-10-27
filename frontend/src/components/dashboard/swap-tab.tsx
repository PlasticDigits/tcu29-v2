import { useMemo, useState } from 'react'
import { useAccount } from 'wagmi'

import { SwapCard } from '../swap/swap-card'
import { SwapForm } from '../swap/swap-form'
import { useOraclePrice } from '../../hooks/use-oracle-price'
import { useSwapLimits } from '../../hooks/use-swap-limits'
import { useSessionStore } from '../../state/use-session-store'
import { formatTokenAmount } from '../../lib/format'

export function SwapTab() {
  const [mode, setMode] = useState<'buy' | 'sell'>('buy')
  const { data: price } = useOraclePrice()
  const { limits } = useSwapLimits()
  const { isConnected } = useAccount()
  const slippageBps = useSessionStore((state) => state.slippageBps)

  const maxAmount = useMemo(() => {
    if (!limits) return undefined
    return mode === 'buy' ? limits.maxBuy : limits.maxSell
  }, [limits, mode])

  return (
    <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
      <SwapCard
        title="Swap"
        description="Execute swaps between USDT and TCU29 with transparent treasury fees."
      >
        <div className="flex gap-2 rounded-full bg-sky/70 p-1 mb-4">
          <button
            type="button"
            onClick={() => setMode('buy')}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition ${
              mode === 'buy' ? 'bg-white text-primary shadow-card' : 'text-slate/60 hover:text-primary'
            }`}
          >
            Buy TCU29
          </button>
          <button
            type="button"
            onClick={() => setMode('sell')}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition ${
              mode === 'sell' ? 'bg-white text-primary shadow-card' : 'text-slate/60 hover:text-primary'
            }`}
          >
            Sell TCU29
          </button>
        </div>
        <SwapForm
          mode={mode}
          price={price?.price}
          maxAmount={maxAmount}
          slippageBps={slippageBps}
          feeBps={limits?.feeBps}
          disabled={!isConnected}
        />
      </SwapCard>
      <div className="space-y-4">
        <div className="rounded-3xl border border-primary/10 bg-white p-5 shadow-card text-sm text-slate/70">
          <h3 className="text-sm font-semibold text-primary mb-2 uppercase tracking-[0.3em]">Limits & Fees</h3>
          <ul className="space-y-2">
            <li>Current fee: {limits ? Number(limits.feeBps) : '--'} bps</li>
            <li>Max buy: {maxAmount ? formatTokenAmount(maxAmount) : '--'} TCU29</li>
            <li>Max sell: {limits?.maxSell ? formatTokenAmount(limits.maxSell) : '--'} USDT</li>
            <li>Slippage tolerance: {slippageBps / 100}%</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
