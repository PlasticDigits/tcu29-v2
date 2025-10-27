/// <reference types="vite/client" />

declare namespace ImportMetaEnv {
  interface Env {
    readonly VITE_TCU_SWAP_ADDRESS: string
    readonly VITE_ACCESS_MANAGER_ADDRESS: string
    readonly VITE_BSC_RPC_URL: string
    readonly VITE_CHAIN_ID?: string
    readonly VITE_WALLETCONNECT_PROJECT_ID?: string
  }
}
