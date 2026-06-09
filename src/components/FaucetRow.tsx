"use client";

import { useAccount } from "wagmi";
import { useFaucet, useUserBalances } from "@/hooks/useFlashX";
import { fmtUSDC } from "@/lib/utils";

export function FaucetRow() {
  const { isConnected } = useAccount();
  const { claimFaucet, isPending, isConfirming, isSuccess } = useFaucet();
  const { usdaBalance, faucetUsed } = useUserBalances();

  const isLoading = isPending || isConfirming;

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center gap-3 py-4 px-6 bg-[#061009] border border-emerald-900/30 rounded-xl text-slate-500 text-sm">
        <span>Connect your wallet to claim test USDA from the faucet</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 px-6 bg-[#061009] border border-emerald-900/30 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1C8 1 3 5.5 3 9a5 5 0 0 0 10 0C13 5.5 8 1 8 1Z" stroke="#10b981" strokeWidth="1.4" strokeLinejoin="round" fill="none"/>
            <path d="M8 6v4M6 10h4" stroke="#10b981" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <p className="text-white text-sm font-semibold">
            USDA Testnet Faucet
          </p>
          <p className="text-slate-400 text-xs">
            {faucetUsed
              ? "Already claimed — 50,000 USDA in wallet"
              : "Claim 50,000 USDA once to try the protocol"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-slate-400 text-xs">Your Balance</p>
          <p className="text-emerald-400 font-bold text-sm">
            {fmtUSDC(usdaBalance)}
          </p>
        </div>

        <button
          onClick={claimFaucet}
          disabled={faucetUsed || isLoading || isSuccess}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
            faucetUsed || isSuccess
              ? "bg-emerald-900/20 border border-emerald-900/30 text-emerald-600 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-400 text-black disabled:opacity-50 disabled:cursor-not-allowed"
          }`}
        >
          {isLoading && (
            <svg
              className="animate-spin h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="12" cy="12" r="10" strokeWidth="4" strokeOpacity="0.2" />
              <path d="M12 2a10 10 0 0 1 10 10" strokeWidth="4" />
            </svg>
          )}
          {faucetUsed || isSuccess
            ? "Claimed"
            : isLoading
            ? "Claiming…"
            : "Claim 50K USDA"}
        </button>
      </div>
    </div>
  );
}
