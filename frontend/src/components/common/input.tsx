import type { ForwardedRef, InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import clsx from 'classnames'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: string
}

export const Input = forwardRef(function Input(
  { className, label, error, ...props }: InputProps,
  ref: ForwardedRef<HTMLInputElement>,
) {
  return (
    <label className="block space-y-2 text-sm">
      {label ? <span className="text-slate font-medium">{label}</span> : null}
      <input
        ref={ref}
        className={clsx(
          'w-full rounded-2xl border bg-sky/30 px-4 py-3 text-slate placeholder:text-slate/40 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary',
          error ? 'border-red-400' : 'border-transparent',
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-red-500">{error}</span> : null}
    </label>
  )
})
