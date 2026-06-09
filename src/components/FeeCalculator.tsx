"use client";

import { useState, useCallback } from "react";
import { calcFlashFee, calcRepayment, fmtTokens, fmtUSDC } from "@/lib/utils";
import { parseUsda } from "@/lib/utils";

const PRESETS = [
  { label: "10K", value: "10000" },
  { label: "100K", value: "100000" },
  { label: "1M", value: "1000000" },
];

export function FeeCalculator() {
  const [input, setInput] = useState("");

  const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9.]/g, "");
    setInput(val);
  }, []);

  const amountWei = parseUsda(input);
  const feeWei = calcFlashFee(amountWei);
  const repayWei = calcRepayment(amountWei);

  const hasAmount = amountWei > 0n;

  return (
    <div className="bg-[#061009] border border-emerald-900/40 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1L3 8.5H7L5 15L13 7.5H9L11 1H8Z" fill="#10b981" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-white">Fee Calculator</h2>
        <span className="ml-auto text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-0.5 font-semibold">
          0.09% fee
        </span>
      </div>

      {/* Input */}
      <div className="mb-5">
        <label className="block text-slate-400 text-xs font-medium uppercase tracking-widest mb-2">
          Borrow Amount (USDA)
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg font-semibold">
            $
          </span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={input}
            onChange={handleInput}
            className="w-full bg-[#030b05] border border-emerald-900/40 rounded-xl pl-9 pr-4 py-3.5 text-white text-xl font-bold focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder-slate-700 no-arrows"
          />
        </div>
      </div>

      {/* Preset chips */}
      <div className="flex gap-2 mb-5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => setInput(p.value)}
            className={`flex-1 py-1.5 rounded-lg text-sm font-semibold border transition-all duration-200 ${
              input === p.value
                ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                : "bg-[#030b05] border-emerald-900/40 text-slate-400 hover:border-emerald-600/40 hover:text-emerald-400"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Output breakdown */}
      <div className="bg-[#030b05] border border-emerald-900/30 rounded-xl p-4 mb-4 flex-1">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-sm">Borrow</span>
            <span
              className={`font-bold text-lg ${
                hasAmount ? "text-emerald-400" : "text-slate-600"
              }`}
              style={
                hasAmount
                  ? {
                      background: "linear-gradient(135deg, #10b981, #34d399)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }
                  : {}
              }
            >
              {hasAmount ? fmtUSDC(amountWei) : "$—"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-sm">
              Fee{" "}
              <span className="text-emerald-600 text-xs font-medium">(0.09%)</span>
            </span>
            <span className={`font-semibold text-sm ${hasAmount ? "text-amber-400" : "text-slate-600"}`}>
              {hasAmount ? `+ ${fmtUSDC(feeWei, 4)}` : "+$—"}
            </span>
          </div>

          <div className="h-px bg-emerald-900/30" />

          <div className="flex items-center justify-between">
            <span className="text-white font-semibold text-sm">Must Repay</span>
            <span
              className={`font-black text-xl ${hasAmount ? "text-white" : "text-slate-600"}`}
            >
              {hasAmount ? fmtUSDC(repayWei) : "$—"}
            </span>
          </div>
        </div>

        {/* Visual progress bar (always 0.09% of borrow — visual only) */}
        {hasAmount && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
              <span>Fee ratio</span>
              <span className="text-emerald-500">0.09%</span>
            </div>
            <div className="h-1.5 bg-[#061009] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: "0.09%",
                  minWidth: "4px",
                  background: "linear-gradient(90deg, #059669, #34d399)",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Info box */}
      <div className="rounded-xl border border-emerald-900/30 bg-emerald-950/20 p-3.5">
        <div className="flex gap-2.5">
          <svg
            className="flex-shrink-0 mt-0.5"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
          >
            <circle cx="7" cy="7" r="6.5" stroke="#10b981" strokeOpacity="0.5" />
            <path
              d="M7 6.5V10M7 4.5V5"
              stroke="#10b981"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-slate-400 text-xs leading-relaxed">
            All in one transaction. If you cannot repay, the loan{" "}
            <span className="text-emerald-400 font-medium">reverts</span> — your
            funds are never at risk.
          </p>
        </div>
      </div>

      {/* Example amounts detail */}
      {hasAmount && (
        <div className="mt-3 text-center">
          <p className="text-slate-600 text-xs">
            {fmtTokens(amountWei, 2)} USDA borrowed →{" "}
            <span className="text-emerald-600">{fmtTokens(feeWei, 4)} USDA fee</span> →{" "}
            {fmtTokens(repayWei, 2)} USDA repaid
          </p>
        </div>
      )}
    </div>
  );
}
