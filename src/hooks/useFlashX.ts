"use client";

import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import {
  ASSET_ABI,
  POOL_ABI,
  FLASH_ASSET_ADDRESS,
  FLASH_POOL_ADDRESS,
} from "@/lib/contracts";

// ── Read: Pool Stats ──────────────────────────────────────────────────────────

export function usePoolStats() {
  const { data, isLoading, error } = useReadContract({
    address: FLASH_POOL_ADDRESS,
    abi: POOL_ABI,
    functionName: "getPoolStats",
    query: { refetchInterval: 3000 },
  });

  if (!data) {
    return {
      tvl: 0n,
      totalLoans: 0n,
      totalVolume: 0n,
      totalFeesEarned: 0n,
      sharePrice: 10n ** 18n,
      lpSupply: 0n,
      isLoading,
      error,
    };
  }

  const [tvl, totalLoans, totalVolume, totalFeesEarned, sharePrice, lpSupply] =
    data as [bigint, bigint, bigint, bigint, bigint, bigint];

  return {
    tvl,
    totalLoans,
    totalVolume,
    totalFeesEarned,
    sharePrice,
    lpSupply,
    isLoading,
    error,
  };
}

// ── Read: Max Flash Loan ──────────────────────────────────────────────────────

export function useMaxFlashLoan() {
  const { data, isLoading } = useReadContract({
    address: FLASH_POOL_ADDRESS,
    abi: POOL_ABI,
    functionName: "maxFlashLoan",
    args: [FLASH_ASSET_ADDRESS],
    query: { refetchInterval: 3000 },
  });

  return { maxLoan: (data as bigint | undefined) ?? 0n, isLoading };
}

// ── Read: User Balances ───────────────────────────────────────────────────────

export function useUserBalances() {
  const { address } = useAccount();

  const { data: usdaBalance } = useReadContract({
    address: FLASH_ASSET_ADDRESS,
    abi: ASSET_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 5000 },
  });

  const { data: lpInfo } = useReadContract({
    address: FLASH_POOL_ADDRESS,
    abi: POOL_ABI,
    functionName: "getLPInfo",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 5000 },
  });

  const { data: usdaAllowance } = useReadContract({
    address: FLASH_ASSET_ADDRESS,
    abi: ASSET_ABI,
    functionName: "allowance",
    args: address ? [address, FLASH_POOL_ADDRESS] : undefined,
    query: { enabled: !!address, refetchInterval: 5000 },
  });

  const { data: faucetUsed } = useReadContract({
    address: FLASH_ASSET_ADDRESS,
    abi: ASSET_ABI,
    functionName: "hasUsedFaucet",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 10000 },
  });

  const lpInfoData = lpInfo as
    | [bigint, bigint, bigint]
    | undefined;

  return {
    usdaBalance: (usdaBalance as bigint | undefined) ?? 0n,
    lpShares: lpInfoData?.[0] ?? 0n,
    lpValue: lpInfoData?.[1] ?? 0n,
    poolShareBps: lpInfoData?.[2] ?? 0n,
    usdaAllowance: (usdaAllowance as bigint | undefined) ?? 0n,
    faucetUsed: (faucetUsed as boolean | undefined) ?? false,
  };
}

// ── Write: Deposit ────────────────────────────────────────────────────────────

export function useDeposit() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const deposit = (amount: bigint) => {
    writeContract({
      address: FLASH_POOL_ADDRESS,
      abi: POOL_ABI,
      functionName: "deposit",
      args: [amount],
    });
  };

  return { deposit, isPending, isConfirming, isSuccess, error };
}

// ── Write: Withdraw ───────────────────────────────────────────────────────────

export function useWithdraw() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const withdraw = (shares: bigint) => {
    writeContract({
      address: FLASH_POOL_ADDRESS,
      abi: POOL_ABI,
      functionName: "withdraw",
      args: [shares],
    });
  };

  return { withdraw, isPending, isConfirming, isSuccess, error };
}

// ── Write: Approve Asset ──────────────────────────────────────────────────────

export function useApproveAsset() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const approveAsset = (amount: bigint) => {
    writeContract({
      address: FLASH_ASSET_ADDRESS,
      abi: ASSET_ABI,
      functionName: "approve",
      args: [FLASH_POOL_ADDRESS, amount],
    });
  };

  return { approveAsset, isPending, isConfirming, isSuccess, error };
}

// ── Write: Faucet ─────────────────────────────────────────────────────────────

export function useFaucet() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claimFaucet = () => {
    writeContract({
      address: FLASH_ASSET_ADDRESS,
      abi: ASSET_ABI,
      functionName: "faucet",
      args: [],
    });
  };

  return { claimFaucet, isPending, isConfirming, isSuccess, error };
}
