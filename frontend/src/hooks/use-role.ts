import { useQuery } from '@tanstack/react-query'
import { useAccount, usePublicClient } from 'wagmi'

import { accessManagerAbi, accessManagerAddress } from '../lib/contracts'
import { BLOCK_REVALIDATE_MS, ROLES } from '../lib/constants'

async function fetchRoles(publicClient: ReturnType<typeof usePublicClient>, address: `0x${string}`) {
  if (!publicClient) throw new Error('Public client unavailable')
  const [guardian, manager] = await Promise.all([
    publicClient.readContract({
      address: accessManagerAddress,
      abi: accessManagerAbi,
      functionName: 'hasRole',
      args: [ROLES.GUARDIAN, address],
    }) as Promise<[boolean, bigint]>,
    publicClient.readContract({
      address: accessManagerAddress,
      abi: accessManagerAbi,
      functionName: 'hasRole',
      args: [ROLES.MANAGER, address],
    }) as Promise<[boolean, bigint]>,
  ])

  return {
    hasGuardianRole: guardian[0],
    guardianDelay: Number(guardian[1]),
    hasManagerRole: manager[0],
    managerDelay: Number(manager[1]),
  }
}

export function useRole() {
  const { address } = useAccount()
  const publicClient = usePublicClient()

  const { data } = useQuery({
    queryKey: ['role-status', address],
    enabled: Boolean(address && publicClient),
    refetchInterval: BLOCK_REVALIDATE_MS,
    queryFn: () => fetchRoles(publicClient as ReturnType<typeof usePublicClient>, address as `0x${string}`),
  })

  return {
    hasGuardianRole: data?.hasGuardianRole ?? false,
    hasManagerRole: data?.hasManagerRole ?? false,
    guardianDelaySeconds: data?.guardianDelay ?? 0,
    managerDelaySeconds: data?.managerDelay ?? 0,
  }
}
