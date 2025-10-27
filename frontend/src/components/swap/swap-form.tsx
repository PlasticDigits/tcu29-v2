import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import toast from 'react-hot-toast'
import * as yup from 'yup'
import { formatUnits, parseUnits } from 'viem'
import { useAccount, usePublicClient, useWalletClient } from 'wagmi'

import { Input } from '../common/input'
import { SwapPreview } from './swap-preview'
import { tcuSwapAbi, tcuSwapAddress } from '../../lib/contracts'
import { erc20Abi } from '../../lib/erc20'
import { FEE_BPS_DENOMINATOR } from '../../lib/constants'

export type SwapFormValues = {
  amount: number
}

type SwapFormProps = {
  mode: 'buy' | 'sell'
  price?: bigint
  maxAmount?: bigint
  slippageBps: number
  feeBps?: bigint
  onSettled?: () => void
  disabled?: boolean
}

type TokenSymbol = 'USDT' | 'TCU29'

type PreviewBreakdown = {
  gross: { value: bigint; token: TokenSymbol }
  fee: { value: bigint; token: TokenSymbol }
  net: { value: bigint; token: TokenSymbol }
}

const schema = yup.object({
  amount: yup.number().positive('Amount must be greater than zero').required('Amount is required'),
})

export function SwapForm({ mode, price, maxAmount, slippageBps, feeBps, onSettled, disabled }: SwapFormProps) {
  const [isSubmitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<SwapFormValues>({ resolver: yupResolver(schema), defaultValues: { amount: 0 } })

  const amount = watch('amount')
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()
  const { address } = useAccount()

  const feeBpsBig = feeBps ?? 0n
  const wad = 10n ** 18n

  const preview = useMemo(() => {
    if (!price || price === 0n || !amount) return null
    const amountWei = parseUnits(amount.toString(), 18)
    if (mode === 'buy') {
      const feeUsdt = feeBpsBig === 0n ? 0n : (amountWei * feeBpsBig) / FEE_BPS_DENOMINATOR
      const netUsdt = amountWei - feeUsdt
      if (netUsdt <= 0n) return null
      const tcuOut = (netUsdt * wad) / price
      return {
        gross: { value: amountWei, token: 'USDT' },
        fee: { value: feeUsdt, token: 'USDT' },
        net: { value: tcuOut, token: 'TCU29' },
      } satisfies PreviewBreakdown
    }
    const usdtOutGross = (amountWei * price) / wad
    const usdtFee = feeBpsBig === 0n ? 0n : (usdtOutGross * feeBpsBig) / FEE_BPS_DENOMINATOR
    const usdtOutNet = usdtOutGross - usdtFee
    return {
      gross: { value: amountWei, token: 'TCU29' },
      fee: { value: usdtFee, token: 'USDT' },
      net: { value: usdtOutNet, token: 'USDT' },
    } satisfies PreviewBreakdown
  }, [amount, feeBpsBig, mode, price])

  const onSubmitInternal = handleSubmit(async (values) => {
    if (!maxAmount) {
      toast.error('Swap limits unavailable')
      return
    }
    if (!walletClient || !publicClient || !address) {
      toast.error('Connect your wallet to continue')
      return
    }
    const amountWei = parseUnits(values.amount.toString(), 18)
    if (mode === 'buy') {
      if (!price || price === 0n) {
        toast.error('Oracle price unavailable')
        return
      }
      const feeUsdt = feeBpsBig === 0n ? 0n : (amountWei * feeBpsBig) / FEE_BPS_DENOMINATOR
      const netUsdt = amountWei - feeUsdt
      if (netUsdt <= 0n) {
        toast.error('Amount must exceed fee amount')
        return
      }
      const tcuOut = (netUsdt * wad) / price
      if (tcuOut > maxAmount) {
        toast.error('Amount exceeds 10% contract inventory')
        return
      }
    } else if (amountWei > maxAmount) {
      toast.error('Amount exceeds 10% contract inventory')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'buy') {
        // approve USDT
        const usdtAddress = (await publicClient.readContract({
          address: tcuSwapAddress,
          abi: tcuSwapAbi,
          functionName: 'usdt',
        })) as `0x${string}`

        const allowance = (await publicClient.readContract({
          address: usdtAddress,
          abi: erc20Abi,
          functionName: 'allowance',
          args: [address, tcuSwapAddress],
        })) as bigint

        if (allowance < amountWei) {
          const approveHash = await walletClient.writeContract({
            address: usdtAddress,
            abi: erc20Abi,
            functionName: 'approve',
            args: [tcuSwapAddress, amountWei],
          })
          await publicClient.waitForTransactionReceipt({ hash: approveHash })
        }

        const swapHash = await walletClient.writeContract({
          address: tcuSwapAddress,
          abi: tcuSwapAbi,
          functionName: 'buyTcu29',
          args: [amountWei],
        })
        await publicClient.waitForTransactionReceipt({ hash: swapHash })
      } else {
        const tcuToken = (await publicClient.readContract({
          address: tcuSwapAddress,
          abi: tcuSwapAbi,
          functionName: 'tcu29',
        })) as `0x${string}`

        const allowance = (await publicClient.readContract({
          address: tcuToken,
          abi: erc20Abi,
          functionName: 'allowance',
          args: [address, tcuSwapAddress],
        })) as bigint

        if (allowance < amountWei) {
          const approveHash = await walletClient.writeContract({
            address: tcuToken,
            abi: erc20Abi,
            functionName: 'approve',
            args: [tcuSwapAddress, amountWei],
          })
          await publicClient.waitForTransactionReceipt({ hash: approveHash })
        }

        const swapHash = await walletClient.writeContract({
          address: tcuSwapAddress,
          abi: tcuSwapAbi,
          functionName: 'sellTcu29',
          args: [amountWei],
        })
        await publicClient.waitForTransactionReceipt({ hash: swapHash })
      }

      toast.success(`Swap executed successfully`)
      reset()
      onSettled?.()
    } catch (error) {
      console.error(error)
      toast.error('Swap failed')
    } finally {
      setSubmitting(false)
    }
  })

  const setFraction = (fraction: number) => {
    if (!maxAmount) return
    if (mode === 'buy') {
      if (!price || price === 0n) return
      const clamped = Math.max(0, Math.min(1, fraction))
      const scale = 10_000n
      const fractionScaled = BigInt(Math.round(clamped * Number(scale)))
      const targetTcuWei = (maxAmount * fractionScaled) / scale
      if (targetTcuWei === 0n) {
        setValue('amount', 0, { shouldDirty: true, shouldTouch: true })
        return
      }
      const netUsdtWei = (targetTcuWei * price) / wad
      const denominator = FEE_BPS_DENOMINATOR - feeBpsBig
      if (denominator <= 0n) return
      const grossUsdtWei = (netUsdtWei * FEE_BPS_DENOMINATOR + denominator - 1n) / denominator
      const human = Number(formatUnits(grossUsdtWei, 18))
      setValue('amount', Number(human.toFixed(6)), { shouldDirty: true, shouldTouch: true })
      return
    }
    const human = Number(formatUnits(maxAmount, 18))
    setValue('amount', Number((human * fraction).toFixed(6)), { shouldDirty: true, shouldTouch: true })
  }

  return (
    <form onSubmit={onSubmitInternal} className="space-y-4">
      <Input
        label={`Amount to ${mode === 'buy' ? 'Spend (USDT)' : 'Swap (TCU29)'}`}
        type="number"
        step="0.0001"
        min="0"
        disabled={disabled || isSubmitting}
        error={errors.amount?.message}
        {...register('amount', { valueAsNumber: true })}
      />
      <div className="flex items-center gap-2 text-xs text-slate/60">
        {[0.25, 0.5, 0.75, 1].map((fraction) => (
          <button
            key={fraction}
            type="button"
            className="flex-1 rounded-full border border-primary/20 px-3 py-2 hover:bg-primary/10 hover:text-primary transition"
            onClick={() => setFraction(fraction)}
            disabled={disabled || isSubmitting}
          >
            {fraction * 100}%
          </button>
        ))}
      </div>
      <SwapPreview mode={mode} preview={preview} slippageBps={slippageBps} price={price} />
      <button
        type="submit"
        disabled={disabled || isSubmitting}
        className="w-full rounded-full bg-primary text-white font-medium py-3 shadow-card hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {disabled ? 'Connect wallet to swap' : isSubmitting ? 'Submitting…' : 'Submit Swap'}
      </button>
    </form>
  )
}
