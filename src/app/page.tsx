import { PoolStats } from "@/components/PoolStats";
import { FeeCalculator } from "@/components/FeeCalculator";
import { LiquidityPanel } from "@/components/LiquidityPanel";
import { FlashExplainer } from "@/components/FlashExplainer";
import { FaucetRow } from "@/components/FaucetRow";

export default function Home() {
  return (
    <div
      className="min-h-screen"
      style={{ background: "#030b05" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">

        {/* Hero */}
        <section className="text-center py-10 slide-up">
          {/* Badge */}
          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 bg-emerald-950/60 border border-emerald-700/40 rounded-full px-4 py-1.5 text-sm text-emerald-400 font-medium">
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Zero Collateral · Single Transaction · Atomic
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight leading-none mb-4">
            Borrow Any Amount.
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              No Collateral.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            Take out uncollateralized flash loans from the liquidity pool.
            <br className="hidden md:block" />
            Use the funds. Return them. All in one atomic transaction.
          </p>
        </section>

        {/* Pool Stats */}
        <section className="slide-up slide-up-delay-1">
          <PoolStats />
        </section>

        {/* Fee Calculator + Liquidity Panel */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 slide-up slide-up-delay-2">
          <FeeCalculator />
          <LiquidityPanel />
        </section>

        {/* Flash Explainer */}
        <section className="slide-up slide-up-delay-3">
          <FlashExplainer />
        </section>

        {/* Faucet Row */}
        <section>
          <FaucetRow />
        </section>

        {/* Footer */}
        <footer className="text-center py-6 border-t border-emerald-900/20">
          <p className="text-slate-600 text-sm">
            FlashX · ERC3156 Flash Loan Protocol · Base Sepolia
          </p>
          <p className="text-slate-700 text-xs mt-1">
            Smart contract addresses are zero-address placeholders until deployed.
          </p>
        </footer>
      </div>
    </div>
  );
}
