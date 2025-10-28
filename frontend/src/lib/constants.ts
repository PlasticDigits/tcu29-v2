const defaultSwapAddress: `0x${string}` = '0x1164aE278D59ec514024A03730fA2E0d54229422'
const defaultAccessManagerAddress: `0x${string}` = '0x57c2AC2d2D65AFEa8789e7381b26676d3BE0b282'

const swapAddress =
  (import.meta.env.VITE_TCU_SWAP_ADDRESS as `0x${string}` | undefined) ?? defaultSwapAddress
const accessAddress =
  (import.meta.env.VITE_ACCESS_MANAGER_ADDRESS as `0x${string}` | undefined) ??
  defaultAccessManagerAddress

const rpcFallback = [
  'https://bsc-dataseed.bnbchain.org',
  'https://bsc-dataseed.nariox.org',
  'https://bsc-dataseed.defibit.io',
  'https://bsc-dataseed.ninicoin.io',
  'https://bsc.nodereal.io',
  'https://bsc-dataseed-public.bnbchain.org',
  'https://bnb.rpc.subquery.network/public',
]

const envRpc = import.meta.env.VITE_BSC_RPC_URL

export const RPC_ENDPOINTS = Array.from(new Set([envRpc, ...rpcFallback].filter(Boolean))) as string[]

if (!swapAddress || !accessAddress || RPC_ENDPOINTS.length === 0) {
  throw new Error(
    'Missing required configuration: ensure VITE_TCU_SWAP_ADDRESS, VITE_ACCESS_MANAGER_ADDRESS, or RPC endpoints are set.',
  )
}

export const CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID ?? 56)

export const DEFAULT_RPC_URL = RPC_ENDPOINTS[0]!

export const TCU_SWAP_ADDRESS = swapAddress as `0x${string}`
export const ACCESS_MANAGER_ADDRESS = accessAddress as `0x${string}`
export const ORACLE_ADDRESS = (import.meta.env.VITE_ORACLE_ADDRESS ?? '0x0F7b4081E023d5962A7CeA0C3530D5deb016779e') as `0x${string}`

export const USDT_DECIMALS = 18n
export const TCU_DECIMALS = 18n

export const FEE_BPS_DENOMINATOR = 10_000n

export const ROLES = {
  GUARDIAN: 1n,
  MANAGER: 2n,
} as const

export const SWAP_CAP_PERCENT = 10n

export const POLLING_INTERVAL_MS = 15_000
export const BLOCK_REVALIDATE_MS = 6_000
export const MAX_ORACLE_AGE_SECONDS = Number(import.meta.env.VITE_MAX_ORACLE_AGE_SECONDS ?? 3_600)
