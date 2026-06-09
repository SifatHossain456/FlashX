"use client";

import { usePoolStats, useMaxFlashLoan } from "@/hooks/useFlashX";
import { fmtCompact, fmtSharePrice } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  pulse?: boolean;
}

function StatCard({ label, value, sub, pulse }: StatCardProps) {
  return (
    <div className="relative group bg-[#061009] border border-emerald-900/40 rounded-xl p-5 hover:border-emerald-500/50 transition-all duration-300 hover:bg-[#071410]">
      <div className="flex items-start justify-between mb-2">
        <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">
          {label}
        </p>
        {pulse && (
          <span className="flex h-2 w-2 relative mt-0.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
      {sub && (
        <p className="text-emerald-500/60 text-xs mt-1 font-medium">{sub}</p>
      )}
    </div>
  );
}

export function PoolStats() {
  const {
    tvl,
    totalLoans,
    totalVolume,
    totalFeesEarned,
    sharePrice,
    isLoading,
  } = usePoolStats();
  const { maxLoan } = useMaxFlashLoan();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-[#061009] border border-emerald-900/40 rounded-xl p-5 animate-pulse"
          >
            <div className="h-3 w-20 bg-emerald-900/40 rounded mb-4" />
            <div className="h-7 w-28 bg-emerald-900/30 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-lg font-bold text-white">Pool Statistics</h2>
        <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-0.5">
          <span className="flex h-1.5 w-1.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span className="text-emerald-400 text-xs font-medium">Live</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard
          label="Total Value Locked"
          value={fmtCompact(tvl)}
          sub="USDA deposited"
          pulse
        />
        <StatCard
          label="Available to Borrow"
          value={fmtCompact(maxLoan)}
          sub="Max flash loan"
          pulse
        />
        <StatCard
          label="Total Flash Loans"
          value={totalLoans.toString()}
          sub="All-time count"
        />
        <StatCard
          label="Total Volume"
          value={fmtCompact(totalVolume)}
          sub="Flash loan volume"
        />
        <StatCard
          label="Fees Earned"
          value={fmtCompact(totalFeesEarned)}
          sub="Distributed to LPs"
        />
        <StatCard
          label="Share Price"
          value={fmtSharePrice(sharePrice)}
          sub="fxLP value in USDA"
        />
      </div>
    </div>
  );
}
