import { useEffect } from "react";
import { getBalanceOf } from "cavos-service-sdk";
import { useProfile } from "@/stores/profileStore";
import { MOCK_USDC_CA } from "@/lib/utils";

export const useAuth = () => {
  const { user, setBalance, clearBalance } = useProfile();

  // Get balance function
  const getBalance = async () => {
    if (!user?.wallet_address) return;

    try {
      // TODO: Change to USDC
      const bal = await getBalanceOf(
        user.wallet_address,
        MOCK_USDC_CA,
        "6",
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
