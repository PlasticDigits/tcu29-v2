import type { ReactNode } from 'react'

type SwapCardProps = {
  title: string
  description: string
  children: ReactNode
}

export function SwapCard({ title, description, children }: SwapCardProps) {
  return (
    <div className="rounded-3xl border border-primary/10 bg-white shadow-card p-6 space-y-4">
      <div>
        <h3 className="text-xl font-semibold text-slate">{title}</h3>
        <p className="text-sm text-slate/60">{description}</p>
      </div>
      {children}
    </div>
  )
}
