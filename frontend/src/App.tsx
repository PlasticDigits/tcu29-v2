import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { routeTree } from './routes'
import { WagmiProvider } from './providers/wagmi-provider'
import { RainbowKitProviderWrapper } from './providers/rainbowkit-provider'
import './index.css'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider>
        <RainbowKitProviderWrapper>
          <RouterProvider router={routeTree} />
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        </RainbowKitProviderWrapper>
      </WagmiProvider>
    </QueryClientProvider>
  )
}

export default App
