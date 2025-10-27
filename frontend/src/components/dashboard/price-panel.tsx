import { useOraclePrice } from '../../hooks/use-oracle-price'
import { StatCard } from '../common/stat-card'

export function PricePanel() {
  const { data, isLoading, isError } = useOraclePrice()

  return (
    <div className="grid gap-4">
      <StatCard
        title="Oracle Price"
        value={isLoading ? 'Loading…' : isError ? 'Unavailable' : `${data?.usd ?? '--'} USD`}
        helper={
          data?.lastUpdated
            ? data.isValid
              ? `Updated ${data.lastUpdated}`
              : `Stale (>${data.maxAgeSeconds / 60}m), updated ${data.lastUpdated}`
            : undefined
        }
      />
      <div className="rounded-2xl border border-primary/10 bg-sky/30 p-5 text-sm text-slate/70">
        <p>
          Oracle data is fetched from the copper price feed at address {data?.oracleAddress ?? '—'}. Swap
          operations verify freshness against the contract’s `MAX_ORACLE_AGE`.
        </p>
      </div>
    </div>
  )
}
