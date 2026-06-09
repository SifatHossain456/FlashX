"use client";

import { useState, useCallback, useEffect } from "react";
import { useAccount } from "wagmi";
import {
  useUserBalances,
  useDeposit,
  useWithdraw,
  useApproveAsset,
} from "@/hooks/useFlashX";
import { usePoolStats } from "@/hooks/useFlashX";
import { fmtTokens, fmtBps, fmtSharePrice, fmtUSDC } from "@/lib/utils";
import { parseUsda } from "@/lib/utils";

type Tab = "deposit" | "withdraw";

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
        active
          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
          : "text-slate-500 hover:text-slate-300 border border-transparent"
      }`}
    >
      {children}
    </button>
  );
}

function ActionButton({
  onClick,
  disabled,
  loading,
  children,
  variant = "primary",
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
        variant === "primary"
          ? "bg-emerald-500 hover:bg-emerald-400 text-black disabled:opacity-40 disabled:cursor-not-allowed"
          : "bg-[#030b05] border border-emerald-600/40 text-emerald-400 hover:bg-emerald-900/20 disabled:opacity-40 disabled:cursor-not-allowed"
      }`}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="12" cy="12" r="10" strokeWidth="4" strokeOpacity="0.2" />
          <path d="M12 2a10 10 0 0 1 10 10" strokeWidth="4" />
        </svg>
      )}
      {children}
    </button>
  );
}

export function LiquidityPanel() {
  const [tab, setTab] = useState<Tab>("deposit");
  const [depositInput, setDepositInput] = useState("");
  const [withdrawInput, setWithdrawInput] = useState("");

  const { isConnected } = useAccount();
  const { usdaBalance, lpShares, lpValue, poolShareBps, usdaAllowance } =
    useUserBalances();
  const { sharePrice } = usePoolStats();

  const {
    approveAsset,
    isPending: approvePending,
    isConfirming: approveConfirming,
    isSuccess: approveSuccess,
  } = useApproveAsset();

  const {
    deposit,
    isPending: depositPending,
    isConfirming: depositConfirming,
    isSuccess: depositSuccess,
  } = useDeposit();

  const {
    withdraw,
    isPending: withdrawPending,
    isConfirming: withdrawConfirming,
    isSuccess: withdrawSuccess,
  } = useWithdraw();

  // Clear inputs on success
  useEffect(() => {
    if (depositSuccess) setDepositInput("");
  }, [depositSuccess]);

  useEffect(() => {
    if (withdrawSuccess) setWithdrawInput("");
  }, [withdrawSuccess]);

  const depositWei = parseUsda(depositInput);
  const withdrawWei = parseUsda(withdrawInput);

  const needsApproval = depositWei > 0n && usdaAllowance < depositWei;

  // Preview: shares to receive on deposit
  const depositSharePreview =
    depositWei > 0n && sharePrice > 0n
      ? (depositWei * 10n ** 18n) / sharePrice
      : 0n;

  // Preview: USDA to receive on withdraw
  const withdrawUsdaPreview =
    withdrawWei > 0n && sharePrice > 0n
      ? (withdrawWei * sharePrice) / 10n ** 18n
      : 0n;

  const handleDeposit = useCallback(() => {
    if (!depositWei) return;
    if (needsApproval) {
      approveAsset(depositWei);
    } else {
      deposit(depositWei);
    }
  }, [depositWei, needsApproval, approveAsset, deposit]);

  const handleWithdraw = useCallback(() => {
    if (!withdrawWei) return;
    withdraw(withdrawWei);
  }, [withdrawWei, withdraw]);

  const isDepositLoading =
    approvePending || approveConfirming || depositPending || depositConfirming;
  const isWithdrawLoading = withdrawPending || withdrawConfirming;

  const depositButtonLabel = () => {
    if (approvePending) return "Approving…";
    if (approveConfirming) return "Confirming Approval…";
    if (approveSuccess && needsApproval) return "Approval Confirmed";
    if (depositPending) return "Depositing…";
    if (depositConfirming) return "Confirming…";
    if (depositSuccess) return "Deposited!";
    if (needsApproval) return "Approve USDA";
    return "Deposit USDA";
  };

  const withdrawButtonLabel = () => {
    if (withdrawPending) return "Withdrawing…";
    if (withdrawConfirming) return "Confirming…";
    if (withdrawSuccess) return "Withdrawn!";
    return "Withdraw USDA";
  };

  return (
    <div className="bg-[#061009] border border-emerald-900/40 rounded-2xl p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 2v12M2 8h12"
              stroke="#10b981"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-white">Liquidity</h2>
        <span className="ml-auto text-xs text-slate-400 font-medium">
          Earn 0.09% per loan
        </span>
      </div>

      {/* Position Summary (if connected and has LP) */}
      {isConnected && lpShares > 0n && (
        <div className="bg-emerald-950/30 border border-emerald-800/30 rounded-xl p-3.5 mb-4">
          <p className="text-xs text-emerald-400/80 font-medium uppercase tracking-widest mb-2">
            Your Position
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <p className="text-white font-bold text-sm">
                {fmtTokens(lpShares, 2)}
              </p>
              <p className="text-slate-500 text-xs">fxLP Shares</p>
            </div>
            <div>
              <p className="text-emerald-400 font-bold text-sm">
                {fmtUSDC(lpValue)}
              </p>
              <p className="text-slate-500 text-xs">USDA Value</p>
            </div>
            <div>
              <p className="text-white font-bold text-sm">
                {fmtBps(poolShareBps)}
              </p>
              <p className="text-slate-500 text-xs">Pool Share</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-[#030b05] rounded-xl mb-5">
        <TabButton active={tab === "deposit"} onClick={() => setTab("deposit")}>
          Deposit
        </TabButton>
        <TabButton
          active={tab === "withdraw"}
          onClick={() => setTab("withdraw")}
        >
          Withdraw
        </TabButton>
      </div>

      {/* Deposit Tab */}
      {tab === "deposit" && (
        <div className="flex flex-col gap-4 flex-1">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-400 text-xs font-medium uppercase tracking-widest">
                USDA Amount
              </label>
              {isConnected && (
                <button
                  onClick={() =>
                    setDepositInput(
                      (Number(usdaBalance) / 1e18).toFixed(2)
                    )
                  }
                  className="text-xs text-emerald-500 hover:text-emerald-400 font-semibold transition-colors"
                >
                  MAX {fmtUSDC(usdaBalance)}
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">
                $
              </span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={depositInput}
                onChange={(e) =>
                  setDepositInput(e.target.value.replace(/[^0-9.]/g, ""))
                }
                className="w-full bg-[#030b05] border border-emerald-900/40 rounded-xl pl-9 pr-4 py-3 text-white text-lg font-bold focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder-slate-700 no-arrows"
              />
            </div>
          </div>

          {/* Preview */}
          {depositWei > 0n && (
            <div className="bg-[#030b05] border border-emerald-900/30 rounded-xl p-3.5 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">You receive</span>
                <span className="text-emerald-400 font-semibold">
                  ~{fmtTokens(depositSharePreview, 4)} fxLP
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Share price</span>
                <span className="text-white">{fmtSharePrice(sharePrice)}</span>
              </div>
              {needsApproval && (
                <div className="pt-1 border-t border-emerald-900/20">
                  <p className="text-amber-400/80 text-xs">
                    Step 1: Approve USDA → Step 2: Deposit
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="mt-auto">
            {!isConnected ? (
              <div className="w-full py-3.5 rounded-xl bg-[#030b05] border border-emerald-900/30 text-slate-500 text-sm text-center font-medium">
                Connect wallet to deposit
              </div>
            ) : (
              <ActionButton
                onClick={handleDeposit}
                disabled={!depositWei || depositWei > usdaBalance}
                loading={isDepositLoading}
              >
                {depositButtonLabel()}
              </ActionButton>
            )}
            {depositWei > usdaBalance && usdaBalance > 0n && (
              <p className="text-red-400/70 text-xs text-center mt-2">
                Insufficient USDA balance
              </p>
            )}
          </div>
        </div>
      )}

      {/* Withdraw Tab */}
      {tab === "withdraw" && (
        <div className="flex flex-col gap-4 flex-1">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-400 text-xs font-medium uppercase tracking-widest">
                fxLP Shares
              </label>
              {isConnected && lpShares > 0n && (
                <button
                  onClick={() =>
                    setWithdrawInput(
                      (Number(lpShares) / 1e18).toFixed(4)
                    )
                  }
                  className="text-xs text-emerald-500 hover:text-emerald-400 font-semibold transition-colors"
                >
                  MAX {fmtTokens(lpShares, 2)} fxLP
                </button>
              )}
            </div>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.0000"
              value={withdrawInput}
              onChange={(e) =>
                setWithdrawInput(e.target.value.replace(/[^0-9.]/g, ""))
              }
              className="w-full bg-[#030b05] border border-emerald-900/40 rounded-xl px-4 py-3 text-white text-lg font-bold focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder-slate-700 no-arrows"
            />
          </div>

          {/* Preview */}
          {withdrawWei > 0n && (
            <div className="bg-[#030b05] border border-emerald-900/30 rounded-xl p-3.5 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">You receive</span>
                <span className="text-emerald-400 font-semibold">
                  ~{fmtUSDC(withdrawUsdaPreview)} USDA
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current USDA value</span>
                <span className="text-white">
                  {lpShares > 0n ? fmtUSDC(lpValue) : "$0.00"}
                </span>
              </div>
            </div>
          )}

          <div className="mt-auto">
            {!isConnected ? (
              <div className="w-full py-3.5 rounded-xl bg-[#030b05] border border-emerald-900/30 text-slate-500 text-sm text-center font-medium">
                Connect wallet to withdraw
              </div>
            ) : lpShares === 0n ? (
              <div className="w-full py-3.5 rounded-xl bg-[#030b05] border border-emerald-900/30 text-slate-500 text-sm text-center font-medium">
                No fxLP shares to withdraw
              </div>
            ) : (
              <ActionButton
                onClick={handleWithdraw}
                disabled={!withdrawWei || withdrawWei > lpShares}
                loading={isWithdrawLoading}
                variant="secondary"
              >
                {withdrawButtonLabel()}
              </ActionButton>
            )}
            {withdrawWei > lpShares && lpShares > 0n && (
              <p className="text-red-400/70 text-xs text-center mt-2">
                Insufficient fxLP balance
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
