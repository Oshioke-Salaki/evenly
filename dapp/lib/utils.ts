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
