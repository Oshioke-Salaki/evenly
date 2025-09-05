import { create } from "zustand";
import { persist } from "zustand/middleware";

export type User = {
  user_id: string;
  email: string;
  wallet_address: string;
};

export type Balance = {
  balance: number;
  balanceRaw: string;
};

interface ProfileState {
  user: User | null;
  balance: Balance | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  logout: () => void;
  setBalance: (balance: Balance) => void;
  clearBalance: () => void;
}

// Create the store with persistence
export const useProfile = create<ProfileState>()(
  persist(
    (set, get) => ({
      user: null,
      balance: null,
      isLoading: true,
      isAuthenticated: false,

      // Actions
      setUser: (user: User) => {
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: () => {
        set({
          user: null,
          balance: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      setBalance: (balance: Balance) => {
        set({ balance });
      },

      clearBalance: () => {
        set({ balance: null });
      },
    }),
    {
      name: "profile-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
