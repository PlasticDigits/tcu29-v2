import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { usePublicClient, useWalletClient } from 'wagmi'
import toast from 'react-hot-toast'
import { formatUnits, parseUnits } from 'viem'
import type { WalletClient } from 'viem'

import { Input } from '../common/input'
import { SwapCard } from '../swap/swap-card'
import { tcuSwapAbi, tcuSwapAddress } from '../../lib/contracts'
import { useSwapLimits } from '../../hooks/use-swap-limits'

type ManagerFormValues = {
  amount: number
}

async function handleWithdraw(
  values: ManagerFormValues,
  token: 'usdt' | 'tcu',
  publicClient: ReturnType<typeof usePublicClient> | undefined,
  walletClient: WalletClient | undefined,
) {
  if (!walletClient || !publicClient) {
    toast.error('Wallet not connected')
    return
  }
  const amountWei = parseUnits(values.amount.toString(), 18)
  if (amountWei <= 0n) {
    toast.error('Amount must be greater than zero')
    return
  }
  const functionName = token === 'usdt' ? 'withdrawUSDT' : 'withdrawTcu29'
  try {
    const hash = await walletClient.writeContract({
      address: tcuSwapAddress,
      abi: tcuSwapAbi,
      functionName,
      args: [amountWei],
      chain: walletClient.chain ?? undefined,
      account: walletClient.account ?? null,
    })
    await publicClient.waitForTransactionReceipt({ hash })
    toast.success(`${token === 'usdt' ? 'USDT' : 'TCU29'} withdrawal executed`)
  } catch (error) {
    console.error(error)
    toast.error('Withdrawal failed')
  }
}

export function ManageTab() {
  const { limits } = useSwapLimits()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()

  const usdtForm = useForm<ManagerFormValues>({ defaultValues: { amount: 0 } })
  const tcuForm = useForm<ManagerFormValues>({ defaultValues: { amount: 0 } })

  useEffect(() => {
    if (limits?.usdtInventory !== undefined) {
      const human = Number(formatUnits(limits.usdtInventory, 18))
      if (Number.isFinite(human)) {
        usdtForm.setValue('amount', human, { shouldDirty: false, shouldTouch: false })
      }
    }
    if (limits?.tcuInventory !== undefined) {
      const human = Number(formatUnits(limits.tcuInventory, 18))
      if (Number.isFinite(human)) {
        tcuForm.setValue('amount', human, { shouldDirty: false, shouldTouch: false })
      }
    }
  }, [limits?.usdtInventory, limits?.tcuInventory, usdtForm, tcuForm])

  const submitUsdt = usdtForm.handleSubmit(async (values) => {
    await handleWithdraw(values, 'usdt', publicClient, walletClient)
    usdtForm.reset()
  })
  const submitTcu = tcuForm.handleSubmit(async (values) => {
    await handleWithdraw(values, 'tcu', publicClient, walletClient)
    tcuForm.reset()
  })

  return (
    <div className="grid gap-6">
      <SwapCard title="Manager Withdrawals" description="Role ID 2 holders can withdraw liquidity from the contract.">
        <div className="grid gap-6 md:grid-cols-2">
          <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
            <Input
              label={`USDT Amount (${limits ? Number(formatUnits(limits.usdtInventory ?? 0n, 18)).toFixed(4) : '--'} available)`}
              type="number"
              step="0.0001"
              error={usdtForm.formState.errors.amount?.message}
              {...usdtForm.register('amount', {
                valueAsNumber: true,
                min: { value: 0, message: 'Amount must be positive' },
              })}
            />
            <button
              className="w-full rounded-full bg-primary text-white font-medium py-3"
              type="button"
              onClick={submitUsdt}
            >
              Withdraw USDT
            </button>
          </form>
          <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
            <Input
              label={`TCU29 Amount (${limits ? Number(formatUnits(limits.tcuInventory ?? 0n, 18)).toFixed(4) : '--'} available)`}
              type="number"
              step="0.0001"
              error={tcuForm.formState.errors.amount?.message}
              {...tcuForm.register('amount', {
                valueAsNumber: true,
                min: { value: 0, message: 'Amount must be positive' },
              })}
            />
            <button
              className="w-full rounded-full bg-copper text-white font-medium py-3"
              type="button"
              onClick={submitTcu}
            >
              Withdraw TCU29
            </button>
          </form>
        </div>
      </SwapCard>
      <SwapCard
        title="Fund Contract"
        description="Send tokens to the swap contract to replenish buy/sell liquidity."
      >
        <div className="space-y-3 text-sm text-slate/70">
          <p>
            Send USDT or TCU29 directly to <code className="break-all text-xs">{tcuSwapAddress}</code> using your wallet’s
            transfer function. Deposits increase inventory for subsequent swaps.
          </p>
          <p>
            Current contract balances: {limits ? Number(formatUnits(limits.usdtInventory ?? 0n, 18)).toFixed(2) : '--'} USDT
            and {limits ? Number(formatUnits(limits.tcuInventory ?? 0n, 18)).toFixed(2) : '--'} TCU29.
          </p>
        </div>
      </SwapCard>
    </div>
  )
}
