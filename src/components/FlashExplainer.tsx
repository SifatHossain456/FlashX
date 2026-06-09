const STEPS = [
  {
    num: "01",
    title: "Borrow",
    desc: "Borrow any amount from the pool with zero collateral. No credit checks, no waiting.",
  },
  {
    num: "02",
    title: "Execute",
    desc: "Use the funds: arbitrage, liquidate, swap collateral, or any on-chain strategy.",
  },
  {
    num: "03",
    title: "Repay",
    desc: "Return principal + 0.09% fee in the same transaction — or it reverts atomically.",
  },
  {
    num: "04",
    title: "Done",
    desc: "Pool gets the fee. LPs earn yield. You keep the profit. Zero counterparty risk.",
  },
];

export function FlashExplainer() {
  return (
    <div className="bg-[#061009] border border-emerald-900/40 rounded-2xl p-6 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-1">
          How Flash Loans Work
        </h2>
        <p className="text-slate-400 text-sm">
          ERC3156-compliant. One transaction. Fully atomic.
        </p>
      </div>

      {/* Steps grid */}
      <div className="relative">
        {/* Connecting line (desktop) */}
        <div className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-emerald-900/20 via-emerald-600/40 to-emerald-900/20" />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4 relative">
          {STEPS.map((step, i) => (
            <div key={step.num} className="relative group">
              {/* Mobile connecting line */}
              {i < STEPS.length - 1 && (
                <div className="md:hidden absolute left-6 top-14 w-px h-8 bg-emerald-900/40" />
              )}

              <div className="flex md:flex-col items-start md:items-center gap-4 md:gap-3 md:text-center">
                {/* Step number circle */}
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full border-2 border-emerald-600/40 bg-emerald-950/50 flex items-center justify-center group-hover:border-emerald-500/60 transition-colors duration-300">
                    <span className="text-emerald-400 font-black text-sm">
                      {step.num}
                    </span>
                  </div>
                  {/* Glow on hover */}
                  <div className="absolute inset-0 rounded-full bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-150" />
                </div>

                <div className="flex-1 md:flex-none">
                  <h3 className="text-white font-bold text-base mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom note */}
      <div className="mt-8 pt-5 border-t border-emerald-900/30 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3">
          {[
            "ERC3156 Compliant",
            "Reentrancy Protected",
            "No Collateral Required",
            "Atomic Execution",
          ].map((tag) => (
            <span
              key={tag}
              className="text-xs text-emerald-500/70 bg-emerald-950/40 border border-emerald-900/40 rounded-full px-3 py-1 font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
        <span className="text-slate-500 text-xs">
          Base Sepolia Testnet
        </span>
      </div>
    </div>
  );
}
