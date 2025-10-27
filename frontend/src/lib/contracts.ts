import { http, fallback } from 'wagmi'
import { bsc } from 'wagmi/chains'
import { getDefaultConfig } from '@rainbow-me/rainbowkit'

import tcuSwapArtifact from '../abi/Tcu29Swap.json'
import accessManagerArtifact from '../abi/AccessManager.json'
import { priceOracleAbi } from './abi/priceOracle'
import {
  ACCESS_MANAGER_ADDRESS,
  CHAIN_ID,
  ORACLE_ADDRESS,
  RPC_ENDPOINTS,
  TCU_SWAP_ADDRESS,
} from './constants'

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ?? 'tcu29-swap'

export const chain = {
  ...bsc,
  id: CHAIN_ID,
  rpcUrls: {
    default: {
      http: RPC_ENDPOINTS,
    },
    public: {
      http: RPC_ENDPOINTS,
    },
  },
}

const transport = fallback(
  RPC_ENDPOINTS.map((url) =>
    http(url, {
      batch: true,
      retryCount: 2,
      retryDelay: 1_000,
      timeout: 10_000,
    }),
  ),
)

export const wagmiConfig = getDefaultConfig({
  appName: 'TCU29 Swap',
  projectId,
  chains: [chain],
  transports: {
    [chain.id]: transport,
  },
  ssr: false,
})

export const chains = [chain]

export const tcuSwapAbi = tcuSwapArtifact.abi
export const tcuSwapAddress = TCU_SWAP_ADDRESS

export const swapEvents = {
  swap: tcuSwapAbi.find((item) => item.type === 'event' && item.name === 'Swap'),
  feeUpdated: tcuSwapAbi.find((item) => item.type === 'event' && item.name === 'FeeUpdated'),
}

export const accessManagerAbi = accessManagerArtifact.abi
export const accessManagerAddress = ACCESS_MANAGER_ADDRESS

export const priceOracleAddress = ORACLE_ADDRESS
export { priceOracleAbi }
