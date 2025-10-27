import { Outlet } from 'react-router-dom'

import { Navbar } from '../common/navbar'
import { Footer } from '../common/footer'

export function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-sky text-slate">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

