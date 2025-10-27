import type { PropsWithChildren } from 'react'
import { RainbowKitProvider } from '@rainbow-me/rainbowkit'

import { chain } from '../lib/contracts'

export function RainbowKitProviderWrapper({ children }: PropsWithChildren) {
  return (
    <RainbowKitProvider initialChain={chain} modalSize="compact">
      {children}
    </RainbowKitProvider>
  )
}
