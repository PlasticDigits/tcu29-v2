import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { formatUnits } from 'viem'
import { usePublicClient } from 'wagmi'

import { priceOracleAbi, priceOracleAddress } from '../lib/contracts'
import { MAX_ORACLE_AGE_SECONDS, POLLING_INTERVAL_MS } from '../lib/constants'

export function useOraclePrice() {
  const publicClient = usePublicClient()

  return useQuery({
    queryKey: ['oracle-price'],
    enabled: Boolean(publicClient),
    refetchInterval: POLLING_INTERVAL_MS,
    queryFn: async () => {
      if (!publicClient) throw new Error('Public client unavailable')

      const [priceData, lastUpdate, isValid] = await Promise.all([
        publicClient.readContract({
          address: priceOracleAddress,
          abi: priceOracleAbi,
          functionName: 'getPrice',
        }),
        publicClient.readContract({
          address: priceOracleAddress,
          abi: priceOracleAbi,
          functionName: 'getLastUpdateTime',
        }),
        publicClient.readContract({
          address: priceOracleAddress,
          abi: priceOracleAbi,
          functionName: 'isPriceValid',
          args: [BigInt(MAX_ORACLE_AGE_SECONDS)],
        }) as Promise<boolean>,
      ])

      const price = Array.isArray(priceData) ? priceData[0] : (priceData as bigint)
      const usd = Number(formatUnits(price, 18)).toFixed(2)
      const lastUpdated = formatDistanceToNow(Number(lastUpdate) * 1000, { addSuffix: true })

      return {
        price,
        usd,
        lastUpdated,
        oracleAddress: priceOracleAddress,
        isValid,
        maxAgeSeconds: MAX_ORACLE_AGE_SECONDS,
      }
    },
  })
}
