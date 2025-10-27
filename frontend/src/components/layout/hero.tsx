import { Link } from 'react-router-dom'

export function Hero() {
  return (
    <section className="bg-hero-gradient text-slate overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 py-24 grid md:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <p className="text-sm uppercase tracking-[0.4em] text-primary/70">Copper-backed liquidity</p>
          <h1 className="text-4xl md:text-5xl font-semibold leading-tight text-slate">
            Swap USDT ↔ TCU29 with guardian-grade oversight
          </h1>
          <p className="text-base text-slate/70 max-w-xl">
            Access compliant swaps on BSC backed by CZodiac’s AccessManager. Guardian and manager roles enforce
            fees, rescue controls, and treasury protections while the oracle keeps pricing fresh.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/dashboard"
              className="px-6 py-3 rounded-full bg-primary text-white font-medium shadow-card hover:bg-primary/90 transition"
            >
              Enter dApp
            </Link>
            <a
              href="#learn-more"
              className="px-6 py-3 rounded-full border border-primary/20 text-primary font-medium hover:bg-primary/5 transition"
            >
              Learn More
            </a>
          </div>
        </div>
        <div className="relative flex justify-center md:justify-end">
          <img
            src="/tcu29-3d.png"
            alt="TCU29 Token"
            className="w-[320px] md:w-[400px] drop-shadow-[0_20px_40px_rgba(11,60,141,0.25)]"
          />
        </div>
      </div>
    </section>
  )
}

