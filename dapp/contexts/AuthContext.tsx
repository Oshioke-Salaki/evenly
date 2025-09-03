"use client";

import { getBalanceOf } from "cavos-service-sdk";
import { createContext, useContext, useState, ReactNode } from "react";

type User = {
  user_id: string;
  email: string;
  wallet_address: string;
};

type AuthContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  balance: {
    balance: number;
    balanceRaw: string;
  } | null;
  getBalance: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<{
    balance: number;
    balanceRaw: string;
  } | null>(null);

  const logout = () => {
    setUser(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  };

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
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, logout, balance, getBalance }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};
