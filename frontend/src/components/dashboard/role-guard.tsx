type RoleGuardProps = {
  guardian: boolean
  manager: boolean
  guardianDelay?: number
  managerDelay?: number
}

export function RoleGuard({ guardian, manager, guardianDelay = 0, managerDelay = 0 }: RoleGuardProps) {
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      <span
        className={`px-3 py-1 rounded-full border ${guardian ? 'border-accent text-accent bg-accent/10' : 'border-slate/30 text-slate/50'}`}
      >
        Guardian{guardianDelay ? ` (delay ${guardianDelay}s)` : ''}
      </span>
      <span
        className={`px-3 py-1 rounded-full border ${manager ? 'border-primary text-primary bg-primary/10' : 'border-slate/30 text-slate/50'}`}
      >
        Manager{managerDelay ? ` (delay ${managerDelay}s)` : ''}
      </span>
    </div>
  )
}
