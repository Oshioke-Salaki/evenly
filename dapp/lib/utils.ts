import { readContractRaw } from "@/hooks/useBlockchain";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { z } from "zod";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatBalance = (amount: number | bigint) => {
  // Convert BigInt to number if needed
  const numAmount =
    typeof amount === "bigint" ? Number(amount) / 100 : amount / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(numAmount));
};

export const BROKE_TOGETHER_CA =
  "0x073d5fedd3ef7cfdba4aa1cb639e7174d12fd38e6b0339e0d4fc241f25f7eb15";

export const MOCK_USDC_CA =
  "0x05ce50f20396d8aa6c1c8638bbfee5a5cae5fcec5b4192a774e45ca814fb508c";

// For converting Hex to contract address
export function bigIntToHex(value: bigint): `0x${string}` {
  return `0x${value.toString(16)}`;
}

export function toEpochTime(date: string | Date): number {
  const d = typeof date === "string" ? new Date(date) : date;
  return Math.floor(d.getTime() / 1000);
}

export function formatEpochTimeLong(epoch: bigint | number): string {
  const date = new Date(Number(epoch) * 1000);
  const now = new Date();

  // Helper: format time as hh:mmam/pm
  const formatTime = (d: Date) => {
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12 || 12;
    return `${hours}:${minutes}${ampm}`;
  };

  // Check if today
  const isToday = date.toDateString() === now.toDateString();

  // Check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) {
    return `Today - ${formatTime(date)}`;
  } else if (isYesterday) {
    return `Yesterday - ${formatTime(date)}`;
  } else {
    return `${date.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
    })} - ${formatTime(date)}`;
  }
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

// Zod validation schemas
export const signupSchema = z
  .object({
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupFormData = z.infer<typeof signupSchema>;

export function validateSignupForm(data: SignupFormData) {
  try {
    signupSchema.parse(data);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: { [key: string]: string } = {};
      error.issues.forEach((issue) => {
        if (issue.path.length > 0) {
          errors[issue.path[0] as string] = issue.message;
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: { general: "Validation failed" } };
  }
}

// Login validation schema
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export function validateLoginForm(data: LoginFormData) {
  try {
    loginSchema.parse(data);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: { [key: string]: string } = {};
      error.issues.forEach((issue) => {
        if (issue.path.length > 0) {
          errors[issue.path[0] as string] = issue.message;
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: { general: "Validation failed" } };
  }
}

export function getTokenFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

// Helper function to extract error message from various error formats
export function getErrorMessage(
  error: any,
  fallback: string = "An unexpected error occurred. Please try again."
): string {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.error ||
    error?.message ||
    fallback
  );
}

export const getAddressByUsername = async (
  username: string
): Promise<string> => {
  const result: any = await readContractRaw("get_address_by_username", [
    username,
  ]);
  return result.toString();
};

export const getUsernameByAddress = async (
  address: string
): Promise<string> => {
  const result: any = await readContractRaw("get_username_by_address", [
    address,
  ]);
  return result.toString();
};

export async function checkUsernameStatus(username: string): Promise<{
  status: "available" | "taken" | "error";
  message?: string;
}> {
  try {
    const result = await getAddressByUsername(username);
    const isTaken = Number(result) !== 0;
    return {
      status: isTaken ? "taken" : "available",
      message: isTaken ? "Username is already taken" : "Username is available",
    };
  } catch (error) {
    console.error("Error checking username availability:", error);
    return {
      status: "error",
      message: "Error checking username availability. Please try again.",
    };
  }
}

export function parseI129(
  i129: { mag: bigint; sign: boolean } | undefined | null
): bigint {
  if (!i129) return 0n;
  return i129.sign ? -i129.mag : i129.mag;
}

export function formatI129Balance(
  value: { mag: bigint; sign: boolean } | undefined | null,
  decimals = 6
): string {
  if (!value) return "0";
  const { mag } = value;

  const divisor = 10n ** BigInt(decimals);

  const integerPart = mag / divisor;
  const fractionalPart = mag % divisor;

  const fractionStr = fractionalPart
    .toString()
    .padStart(decimals, "0")
    .replace(/0+$/, ""); // trim trailing zeros

  let formatted = integerPart.toString();
  if (fractionStr.length > 0) {
    formatted += "." + fractionStr;
  }

  if (mag === 0n) {
    return "0";
  }
  return Number(formatted).toFixed(2);
}

export function calculateGroupSettledPercentage(
  totalExpenses: number,
  totalMembers: number,
  userDebtBalance: { mag: bigint; sign: boolean } | undefined | null
): number {
  if (totalMembers <= 0 || totalExpenses <= 0) return 0;

  const sharePerMember = totalExpenses / totalMembers;
  const signedDebt = Number(parseI129(userDebtBalance));

  // If user is owed money (negative debt) → fully settled
  if (signedDebt <= 0) {
    return 100;
  }

  // If user owes money
  const owedFraction = signedDebt / sharePerMember;
  const percentage = Math.max(0, (1 - owedFraction) * 100);

  return Math.min(100, percentage); // clamp between 0 and 100
}

export function formatBigIntAsFixed(raw: bigint): string {
  const DECIMALS = 6n; // number of decimal places
  const divisor = 10n ** DECIMALS; // 10^4 = 10000n

  const integerPart = raw / divisor; // integer part
  const fractionalPart = raw % divisor; // fractional part (0 to 9999)

  // Pad fractional part to ensure exactly 4 digits
  const fractionStr = fractionalPart.toString().padStart(Number(DECIMALS), "0");

  return Number(`${integerPart}.${fractionStr}`).toFixed(2);
}



