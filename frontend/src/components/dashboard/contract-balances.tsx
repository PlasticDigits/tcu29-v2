import { useQuery } from '@tanstack/react-query'
import { formatUnits } from 'viem'
import { usePublicClient } from 'wagmi'

import { tcuSwapAbi, tcuSwapAddress } from '../../lib/contracts'
import { USDT_DECIMALS, TCU_DECIMALS } from '../../lib/constants'
import { StatCard } from '../common/stat-card'

const USDT_DECIMALS_NUMBER = Number(USDT_DECIMALS)
const TCU_DECIMALS_NUMBER = Number(TCU_DECIMALS)

type PublicClient = NonNullable<ReturnType<typeof usePublicClient>>

async function fetchBalances(publicClient: PublicClient) {
  const [usdt, tcu] = await Promise.all([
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

  const erc20Abi = [
    {
      name: 'balanceOf',
      type: 'function',
      stateMutability: 'view',
      inputs: [{ name: 'account', type: 'address' }],
      outputs: [{ name: 'balance', type: 'uint256' }],
    },
  ] as const

  const [usdtBalance, tcuBalance] = await Promise.all([
    publicClient.readContract({
      address: usdt,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [tcuSwapAddress],
    }) as Promise<bigint>,
    publicClient.readContract({
      address: tcu,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [tcuSwapAddress],
    }) as Promise<bigint>,
  ])

  return {
    usdt: Number(formatUnits(usdtBalance, USDT_DECIMALS_NUMBER)).toLocaleString(),
    tcu: Number(formatUnits(tcuBalance, TCU_DECIMALS_NUMBER)).toLocaleString(),
  }
}

export function ContractBalances() {
  const publicClient = usePublicClient()

  const { data, isLoading } = useQuery({
    queryKey: ['contract-balances'],
    enabled: Boolean(publicClient),
    queryFn: () => fetchBalances(publicClient as PublicClient),
  })

  return (
    <div className="grid gap-4">
      <StatCard title="Contract USDT" value={isLoading ? 'Loading…' : `${data?.usdt ?? '--'}`} helper="10% swap caps apply" />
      <StatCard title="Contract TCU29" value={isLoading ? 'Loading…' : `${data?.tcu ?? '--'}`} helper="Updated on refresh" />
    </div>
  )
}
