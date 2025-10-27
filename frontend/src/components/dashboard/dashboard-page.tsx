import { useMemo, useState } from 'react'
import { Tab } from '@headlessui/react'

import { SwapTab } from './swap-tab'
import { ManageTab } from './manage-tab'
import { GuardianTab } from './guardian-tab'
import { useRole } from '../../hooks/use-role'
import { RoleGuard } from './role-guard'

const tabs = ['Swap', 'Manage', 'Guardian'] as const

export function DashboardPage() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { hasGuardianRole, hasManagerRole, guardianDelaySeconds, managerDelaySeconds } = useRole()

  const availableTabs = useMemo(() => {
    return tabs.filter((tab) => {
      if (tab === 'Guardian' && !hasGuardianRole) return false
      if (tab === 'Manage' && !hasManagerRole) return false
      return true
    })
  }, [hasGuardianRole, hasManagerRole])

  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate">TCU29 Dashboard</h1>
            <p className="text-slate/70 text-sm">
              Monitor swap rates, view contract balances, and execute role-based actions.
            </p>
          </div>
          <RoleGuard
            guardian={hasGuardianRole}
            manager={hasManagerRole}
            guardianDelay={guardianDelaySeconds}
            managerDelay={managerDelaySeconds}
          />
        </div>
        <Tab.Group selectedIndex={selectedIndex} onChange={setSelectedIndex}>
          <Tab.List className="flex gap-2 rounded-full bg-sky/70 p-1">
            {availableTabs.map((tab) => (
              <Tab
                key={tab}
                className={({ selected }) =>
                  `flex-1 rounded-full px-6 py-2 text-sm font-medium transition ${
                    selected ? 'bg-white text-primary shadow-card' : 'text-slate/60 hover:text-primary'
                  }`
                }
              >
                {tab}
              </Tab>
            ))}
          </Tab.List>
          <Tab.Panels className="mt-8">
            {availableTabs.map((tab) => (
              <Tab.Panel key={tab} className="focus:outline-none">
                {tab === 'Swap' && <SwapTab />}
                {tab === 'Manage' && <ManageTab />}
                {tab === 'Guardian' && <GuardianTab />}
              </Tab.Panel>
            ))}
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  )
}
