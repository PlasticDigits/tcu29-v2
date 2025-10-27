import { formatUnits } from 'viem'

import { formatBps } from '../../lib/format'

type SwapPreviewProps = {
  mode: 'buy' | 'sell'
  preview: {
    gross: { value: bigint; token: 'USDT' | 'TCU29' }
    fee: { value: bigint; token: 'USDT' | 'TCU29' }
    net: { value: bigint; token: 'USDT' | 'TCU29' }
  } | null
  slippageBps: number
  price?: bigint
}

export function SwapPreview({ preview, slippageBps, price }: SwapPreviewProps) {
  const grossDisplay = preview ? `${formatUnits(preview.gross.value, 18)} ${preview.gross.token}` : '--'
  const feeDisplay = preview ? `${formatUnits(preview.fee.value, 18)} ${preview.fee.token}` : '--'
  const netDisplay = preview ? `${formatUnits(preview.net.value, 18)} ${preview.net.token}` : '--'

  return (
    <div className="rounded-2xl bg-sky/40 p-4 text-sm text-slate/70 space-y-2">
      <p>Slippage tolerance: {formatBps(slippageBps)}</p>
      <p>Gross input: {grossDisplay}</p>
      <p>Estimated fee: {feeDisplay}</p>
      <p>You receive: {netDisplay}</p>
      {price ? <p>Oracle price: ${Number(formatUnits(price, 18)).toFixed(2)}</p> : null}
    </div>
  )
}
