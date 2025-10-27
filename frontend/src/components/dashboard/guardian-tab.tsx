import { useForm } from 'react-hook-form'
import { usePublicClient, useWalletClient } from 'wagmi'
import toast from 'react-hot-toast'

import { SwapCard } from '../swap/swap-card'
import { Input } from '../common/input'
import { tcuSwapAbi, tcuSwapAddress } from '../../lib/contracts'

const MAX_FEE_BPS = 500

export function GuardianTab() {
  const form = useForm<{ feeBps: number; rescueToken: string }>()
  const publicClient = usePublicClient()
  const walletClient = useWalletClient()

  const updateFee = form.handleSubmit(async ({ feeBps }) => {
    if (!walletClient.data || !publicClient) {
      toast.error('Wallet not connected')
      return
    }
    if (feeBps > MAX_FEE_BPS) {
      toast.error('Fee exceeds MAX_FEE_BPS (500)')
      return
    }
    try {
      const hash = await walletClient.data.writeContract({
        address: tcuSwapAddress,
        abi: tcuSwapAbi,
        functionName: 'setFee',
        args: [BigInt(feeBps)],
      })
      await publicClient.waitForTransactionReceipt({ hash })
      toast.success('Fee updated')
    } catch (error) {
      console.error(error)
      toast.error('Failed to update fee')
    }
  })

  const rescue = form.handleSubmit(async ({ rescueToken }) => {
    if (!walletClient.data || !publicClient) {
      toast.error('Wallet not connected')
      return
    }
    try {
      const hash = await walletClient.data.writeContract({
        address: tcuSwapAddress,
        abi: tcuSwapAbi,
        functionName: 'rescueERC20',
        args: [rescueToken as `0x${string}`],
      })
      await publicClient.waitForTransactionReceipt({ hash })
      toast.success('Rescue executed')
    } catch (error) {
      console.error(error)
      toast.error('Failed to rescue token')
    }
  })

  return (
    <div className="grid gap-6">
      <SwapCard title="Guardian Fee Controls" description="Update swap fees (capped at contract MAX_FEE_BPS).">
        <form className="space-y-4" onSubmit={updateFee}>
          <Input
            label="Fee BPS"
            type="number"
            step="1"
            min="0"
            max={MAX_FEE_BPS}
            {...form.register('feeBps', { valueAsNumber: true })}
          />
          <button type="submit" className="rounded-full bg-primary text-white py-3 px-6 font-medium">
            Update Fee
          </button>
        </form>
      </SwapCard>
      <SwapCard title="Rescue ERC20" description="Guardian role can evacuate arbitrary ERC-20 to treasury.">
        <form className="space-y-4" onSubmit={rescue}>
          <Input
            label="Token Address"
            placeholder="0x…"
            error={form.formState.errors.rescueToken?.message}
            {...form.register('rescueToken', {
              validate: (value) =>
                value?.startsWith('0x') && value.length === 42 ? true : 'Enter a valid address',
            })}
          />
          <button type="submit" className="rounded-full bg-copper text-white py-3 px-6 font-medium">
            Rescue Token
          </button>
        </form>
      </SwapCard>
    </div>
  )
}
