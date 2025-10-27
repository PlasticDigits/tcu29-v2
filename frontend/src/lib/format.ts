import { formatUnits } from 'viem'

export function formatTokenAmount(value?: bigint, decimals = 18, precision = 4) {
  if (value === undefined) return '--'
  const formatted = formatUnits(value, decimals)
  const numeric = Number.parseFloat(formatted)
  if (Number.isNaN(numeric)) return formatted
  return numeric.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision,
  })
}

export function formatBps(value?: number) {
  if (value === undefined) return '--'
  return `${(value / 100).toFixed(2)}%`
}

