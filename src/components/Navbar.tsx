"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import Link from "next/link";

function FlashXLogo() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0"
    >
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="8" fill="url(#logoGrad)" />
      {/* Lightning bolt */}
      <path
        d="M21 4L11 19H18L15 32L25 17H18L21 4Z"
        fill="white"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-emerald-900/40 bg-[#030b05]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <FlashXLogo />
            <div>
              <div className="flex items-center gap-1">
                <span className="text-white font-bold text-xl tracking-tight">
                  Flash
                </span>
                <span
                  className="font-black text-xl"
                  style={{
                    background: "linear-gradient(135deg, #10b981, #34d399)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  X
                </span>
              </div>
              <p className="text-emerald-500/70 text-[10px] font-medium tracking-widest uppercase -mt-0.5">
                Zero Collateral Flash Loans
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-emerald-400 font-semibold text-sm border-b-2 border-emerald-400 pb-0.5 hover:text-emerald-300 transition-colors"
            >
              Pool
            </Link>
            <a
              href="https://eips.ethereum.org/EIPS/eip-3156"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 font-medium text-sm hover:text-emerald-400 transition-colors"
            >
              Docs
            </a>
          </div>

          {/* Connect Button */}
          <ConnectButton
            showBalance={false}
            chainStatus="icon"
            accountStatus="address"
          />
        </div>
      </div>
    </nav>
  );
}
