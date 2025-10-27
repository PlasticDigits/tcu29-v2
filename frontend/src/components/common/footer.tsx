export function Footer() {
  return (
    <footer className="border-t border-primary/10 bg-slate text-sky">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/tcu29-3d.png" alt="TCU29 token" className="h-12 w-12 object-contain" />
          <div>
            <p className="text-sm font-semibold tracking-wide uppercase text-accent">TCU29 Swap</p>
            <p className="text-xs text-sky/70">Copper-backed swaps secured by guardian oversight.</p>
          </div>
        </div>
        <div className="text-xs text-sky/60">
          © {new Date().getFullYear()} CZodiac. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

