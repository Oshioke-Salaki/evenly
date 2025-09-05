import { useEffect } from "react";
import { getBalanceOf } from "cavos-service-sdk";
import { useAuthStore } from "@/stores/authStore";
import { useProfile } from "@/stores/profileStore";

export const useAuth = () => {
  const { user, setBalance, clearBalance } = useProfile();

  // Get balance function
  const getBalance = async () => {
    if (!user?.wallet_address) return;

    try {
      // TODO: Change to USDC
      const bal = await getBalanceOf(
        user.wallet_address,
        "0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d",
        "18",
        process.env.NEXT_PUBLIC_CAVOS_ORG_SECRET!
      );
      setBalance(bal);
      console.log("STRK Balance:", bal);
    } catch (error) {
      console.error("Balance check failed:", error);
      clearBalance();
    }
  };

  return {
    getBalance,
  };
};
