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
  address: string;
  user: User | null;
  balance: Balance | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  username: string | null;
  accessToken: string | null;
  setAccessToken: (token: string) => void;
  setUsername: (username: string) => void;
  setAddress: (address: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
  setBalance: (balance: Balance | null) => void;
  clearBalance: () => void;
}

// Create the store with persistence
// Create the store with persistence
export const useProfile = create<ProfileState>()(
  persist(
    (set, get) => ({
      user: null,
      balance: null,
      isLoading: true, // start in loading state
      isAuthenticated: false,
      accessToken: null,
      address: "",
      username: null,

      setUsername: (username: string) => {
        set({ username });
      },

      setUser: (user: User) => {
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      setAccessToken: (token: string) => {
        set({ accessToken: token });
      },

      setAddress: (address: string) => {
        set({ address });
      },

      logout: () => {
        set({
          user: null,
          balance: null,
          username: null,
          accessToken: null,
          address: "",
          isAuthenticated: false,
          isLoading: false,
        });
      },

      setBalance: (balance: Balance | null) => {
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
        username: state.username,
        address: state.address,
        balance: state.balance,
        accessToken: state.accessToken,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (!error) {
          setTimeout(() => {
            useProfile.setState({ isLoading: false });
          }, 0);
        }
      },
    }
  )
);
