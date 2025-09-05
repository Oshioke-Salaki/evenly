import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { decodeJWT, isTokenValid } from '@/lib/utils';

export type User = {
  user_id: string;
  email: string;
  wallet_address: string;
};

export type Balance = {
  balance: number;
  balanceRaw: string;
};

interface AuthState {
  user: User | null;
  balance: Balance | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setBalance: (balance: Balance) => void;
  clearBalance: () => void;
  setLoading: (isLoading: boolean) => void;
  setAccessToken: (accessToken: string) => void;
  setRefreshToken: (refreshToken: string) => void;
  autoConnect: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      balance: null,
      isLoading: true,
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,

      // Actions
      setUser: (user: User) => {
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      setTokens: (accessToken: string, refreshToken: string) => {
        set({
          accessToken,
          refreshToken,
        });
      },

      logout: () => {
        set({
          user: null,
          balance: null,
          accessToken: null,
          refreshToken: null,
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

      setLoading: (isLoading: boolean) => {
        set({ isLoading });
      },

      setAccessToken: (accessToken: string) => {
        set({ accessToken });
      },

      setRefreshToken: (refreshToken: string) => {
        set({ refreshToken });
      },

      autoConnect: () => {
        const { accessToken } = get();

        console.log(accessToken, "accessToken");
        
        if (!accessToken) {
          set({ isLoading: false });
          return;
        }

        if (!isTokenValid(accessToken)) {
          console.log('Token is expired or invalid, clearing auth state');
          get().logout();
          return;
        }

        const decoded = decodeJWT(accessToken);

        console.log(decoded)

        if (decoded && decoded.user_id && decoded.email && decoded.wallet_address) {
          set({
            user: {
              user_id: decoded.user_id,
              email: decoded.email,
              wallet_address: decoded.wallet_address,
            },
            isAuthenticated: true,
            isLoading: false,
          });
          console.log('User restored from valid token');
        } else {
          console.log('Invalid token payload, clearing auth state');
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
);
