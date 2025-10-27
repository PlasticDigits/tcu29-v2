import { Link, NavLink } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-sky/80 backdrop-blur border-b border-primary/10">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src="/tcu29-logo.png" alt="TCU29" className="h-10 w-10" />
          <div className="text-left">
            <span className="block text-primary text-lg font-semibold">TCU29</span>
            <span className="block text-xs text-slate/70 uppercase tracking-[0.2em]">
              Copper Backed Swaps
            </span>
          </div>
        </Link>
        <nav className="hidden md:flex gap-6 text-sm font-medium">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-slate/70'}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-slate/70'}`
            }
          >
            Dashboard
          </NavLink>
        </nav>
        <div className="flex items-center gap-3">
          <ConnectButton chainStatus="icon" showBalance={false} accountStatus={{ smallScreen: 'avatar' }} />
        </div>
      </div>
    </header>
  )
}

