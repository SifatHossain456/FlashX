/**
 * Calculate the flash loan fee for a given amount (0.09% = 9 bps)
 */
export function calcFlashFee(amount: bigint): bigint {
  return (amount * 9n) / 10000n;
}

/**
 * Calculate the total repayment: principal + fee
 */
export function calcRepayment(amount: bigint): bigint {
  return amount + calcFlashFee(amount);
}

/**
 * Format wei (18 decimals) as a USD-style string: "$1,234.56"
 */
export function fmtUSDC(wei: bigint, dp = 2): string {
  if (wei === 0n) return "$0.00";
  const divisor = 10n ** 18n;
  const whole = wei / divisor;
  const remainder = wei % divisor;
  const decimals = Number(remainder) / 1e18;
  const value = Number(whole) + decimals;
  return (
    "$" +
    value.toLocaleString("en-US", {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp,
    })
  );
}

/**
 * Format wei (18 decimals) as a plain token amount: "1,234.5678"
 */
export function fmtTokens(wei: bigint, dp = 4): string {
  if (wei === 0n) return "0";
  const divisor = 10n ** 18n;
  const whole = wei / divisor;
  const remainder = wei % divisor;
  const decimals = Number(remainder) / 1e18;
  const value = Number(whole) + decimals;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: dp,
    maximumFractionDigits: dp,
  });
}

/**
 * Format basis points as a percentage string: "12.34%"
 */
export function fmtBps(bps: bigint): string {
  const value = Number(bps) / 100;
  return value.toFixed(2) + "%";
}

/**
 * Format share price as "1.000923 USDA/share"
 */
export function fmtSharePrice(wei: bigint): string {
  if (wei === 0n) return "1.000000 USDA/share";
  const value = Number(wei) / 1e18;
  return value.toFixed(6) + " USDA/share";
}

/**
 * Format wei (18 decimals) in compact notation: "$1.2M", "$450K", "$900"
 */
export function fmtCompact(wei: bigint): string {
  if (wei === 0n) return "$0";
  const divisor = 10n ** 18n;
  const whole = Number(wei / divisor);
  const frac = Number(wei % divisor) / 1e18;
  const value = whole + frac;

  if (value >= 1_000_000) {
    return "$" + (value / 1_000_000).toFixed(2) + "M";
  }
  if (value >= 1_000) {
    return "$" + (value / 1_000).toFixed(1) + "K";
  }
  return "$" + value.toFixed(2);
}

/**
 * Parse a user-typed USDA string into wei bigint
 */
export function parseUsda(value: string): bigint {
  if (!value || value === "") return 0n;
  const cleaned = value.replace(/,/g, "");
  const [whole, frac = ""] = cleaned.split(".");
  const fracPadded = frac.slice(0, 18).padEnd(18, "0");
  try {
    return BigInt(whole || "0") * 10n ** 18n + BigInt(fracPadded);
  } catch {
    return 0n;
  }
}
