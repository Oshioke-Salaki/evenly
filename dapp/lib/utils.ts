import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatBalance = (amount: number) => {
  return `${amount.toFixed(2)} STRK`;
};

export const BROKE_TOGETHER_CA =
  "0x066457d0181aef4ad03c5d00a502aecc591da9d00afdb45c545f44469346bf92";

// For converting Hex to contract address
export function bigIntToHex(value: bigint): `0x${string}` {
  return `0x${value.toString(16)}`;
}

export function toEpochTime(date: string | Date): number {
  const d = typeof date === "string" ? new Date(date) : date;
  return Math.floor(d.getTime() / 1000);
}

export function formatStarknetAddress(
  address: string | number | bigint
): string {
  try {
    const bigintAddr = BigInt(address);
    return "0x" + bigintAddr.toString(16);
  } catch (err) {
    console.error("Invalid address:", address, err);
    return "";
  }
}

export function normalizeAddress(addr: string): string {
  if (!addr.startsWith("0x")) throw new Error("Invalid address");

  // Strip prefix and lowercase
  let hex = addr.slice(2).toLowerCase();

  // Pad to 64 chars (Starknet standard)
  hex = hex.padStart(64, "0");

  return "0x" + hex;
}

export function isWalletAddress(input: string): boolean {
  return input.startsWith("0x");
}
