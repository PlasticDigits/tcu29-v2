type StatCardProps = {
  title: string
  value: string
  helper?: string
}

export function StatCard({ title, value, helper }: StatCardProps) {
  return (
    <div className="rounded-3xl border border-primary/10 bg-white shadow-card p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-primary/70 mb-3">{title}</p>
      <p className="text-2xl font-semibold text-slate">{value}</p>
      {helper ? <p className="text-xs text-slate/60 mt-2">{helper}</p> : null}
    </div>
  )
}

