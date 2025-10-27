import { useQuery } from '@tanstack/react-query'
import { usePublicClient } from 'wagmi'

import { tcuSwapAbi, tcuSwapAddress } from '../lib/contracts'
import { POLLING_INTERVAL_MS } from '../lib/constants'
import { erc20Abi } from '../lib/erc20'

async function fetchSwapLimits(publicClient: ReturnType<typeof usePublicClient>) {
  if (!publicClient) throw new Error('Public client unavailable')
  const [feeBps, usdtAddress, tcuAddress] = await Promise.all([
    publicClient.readContract({
      address: tcuSwapAddress,
      abi: tcuSwapAbi,
      functionName: 'feeBps',
    }) as Promise<bigint>,
    publicClient.readContract({
      address: tcuSwapAddress,
      abi: tcuSwapAbi,
      functionName: 'usdt',
    }) as Promise<`0x${string}`>,
    publicClient.readContract({
      address: tcuSwapAddress,
      abi: tcuSwapAbi,
      functionName: 'tcu29',
    }) as Promise<`0x${string}`>,
  ])

  const [usdtBalance, tcuBalance] = await Promise.all([
    publicClient.readContract({
      address: usdtAddress,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [tcuSwapAddress],
    }) as Promise<bigint>,
    publicClient.readContract({
      address: tcuAddress,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [tcuSwapAddress],
    }) as Promise<bigint>,
  ])

  const tenPercent = (value: bigint) => {
    const cap = value / 10n
    return cap === 0n ? value : cap
  }

  return {
    feeBps,
    usdtAddress,
    tcuAddress,
    usdtInventory: usdtBalance,
    tcuInventory: tcuBalance,
    maxBuy: tenPercent(tcuBalance),
    maxSell: tenPercent(usdtBalance),
  }
}

export function useSwapLimits() {
  const publicClient = usePublicClient()

  const query = useQuery({
    queryKey: ['swap-limits'],
    enabled: Boolean(publicClient),
    refetchInterval: POLLING_INTERVAL_MS,
    queryFn: () => fetchSwapLimits(publicClient),
  })

  return {
    limits: query.data,
    ...query,
  }
}
