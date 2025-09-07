import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { shortString } from "starknet";

/**
 * Check if a user has already set up their username
 * @param walletAddress - The user's wallet address
 * @returns Promise<boolean> - true if username exists, false otherwise
 */
export async function hasUsernameSetup(walletAddress: string): Promise<boolean> {
  try {
    // TODO: Replace with actual contract call when ready
    // For now, simulate checking if username exists
    // const username = await contractRead(BROKE_TOGETHER_ABI, "get_username_by_address", [walletAddress]);
    // return username && username !== "0x0";
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // For demo purposes, return false to always show username setup
    // In production, this would check the actual contract state
    return false;
  } catch (error) {
    console.error("Error checking username setup:", error);
    return false;
  }
}

/**
 * Validate username format
 * @param username - The username to validate
 * @returns object with isValid boolean and error message if invalid
 */
export function validateUsername(username: string): { isValid: boolean; error?: string } {
  if (!username) {
    return { isValid: false, error: "Username is required" };
  }
  
  if (username.length < 3) {
    return { isValid: false, error: "Username must be at least 3 characters" };
  }
  
  if (username.length > 20) {
    return { isValid: false, error: "Username must be 20 characters or less" };
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { isValid: false, error: "Username can only contain letters, numbers, and underscores" };
  }
  
  return { isValid: true };
}

/**
 * Format username for display
 * @param username - Raw username or encoded username
 * @returns Formatted username string
 */
export function formatUsername(username: string | undefined): string {
  if (!username) return "Unknown";
  
  try {
    // Try to decode if it's a short string from contract
    if (username.startsWith("0x")) {
      return shortString.decodeShortString(username);
    }
    return username;
  } catch (error) {
    return username;
  }
}
