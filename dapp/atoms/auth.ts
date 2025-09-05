import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { decodeJWT, isTokenValid } from '@/lib/utils';

// User type
export type User = {
  user_id: string;
  email: string;
  wallet_address: string;
};

// Balance type
export type Balance = {
  balance: number;
  balanceRaw: string;
};

// Auth state type
export type AuthState = {
  user: User | null;
  balance: Balance | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
};

// Action types
export type AuthAction = 
  | { type: 'LOGIN'; payload: { user: User; accessToken: string; refreshToken: string } }
  | { type: 'LOGOUT' }
  | { type: 'SET_BALANCE'; payload: { balance: Balance } }
  | { type: 'CLEAR_BALANCE' }
  | { type: 'SET_LOADING'; payload: { isLoading: boolean } }
  | { type: 'AUTO_CONNECT' };

// Initial state
const initialState: AuthState = {
  user: null,
  balance: null,
  isLoading: true,
  isAuthenticated: false,
  accessToken: null,
  refreshToken: null,
};

// Main auth state atom
export const authStateAtom = atomWithStorage<AuthState>('authState', initialState);

// Auth state atom with actions
export const authAtom = atom(
  (get) => get(authStateAtom),
  (get, set, action: AuthAction) => {
    const currentState = get(authStateAtom);
    
    switch (action.type) {
      case 'LOGIN':
        const newState = {
          ...currentState,
          user: action.payload.user,
          accessToken: action.payload.accessToken,
          refreshToken: action.payload.refreshToken,
          isAuthenticated: true,
          isLoading: false,
        };
        set(authStateAtom, newState);
        break;
        
      case 'LOGOUT':
        set(authStateAtom, {
          ...initialState,
          isLoading: false,
        });
        break;
        
      case 'SET_BALANCE':
        set(authStateAtom, {
          ...currentState,
          balance: action.payload.balance,
        });
        break;
        
      case 'CLEAR_BALANCE':
        set(authStateAtom, {
          ...currentState,
          balance: null,
        });
        break;
        
      case 'SET_LOADING':
        set(authStateAtom, {
          ...currentState,
          isLoading: action.payload.isLoading,
        });
        break;
        
      case 'AUTO_CONNECT':
        const token = currentState.accessToken;
        
        if (!token) {
          set(authStateAtom, {
            ...currentState,
            isLoading: false,
          });
          return;
        }

        // Check if token is valid and not expired
        if (!isTokenValid(token)) {
          console.log('Token is expired or invalid, clearing auth state');
          set(authStateAtom, {
            ...initialState,
            isLoading: false,
          });
          return;
        }

        // Token is valid, decode it to get user info
        const decoded = decodeJWT(token);
        console.log(decoded, "decoded token");

        if (decoded && decoded.user_id && decoded.email && decoded.wallet_address) {
          set(authStateAtom, {
            ...currentState,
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
          set(authStateAtom, {
            ...initialState,
            isLoading: false,
          });
        }
        break;
    }
  }
);

// Convenience atoms for backward compatibility
export const userAtom = atom(
  (get) => get(authAtom).user
);

export const balanceAtom = atom(
  (get) => get(authAtom).balance
);

export const isLoadingAtom = atom(
  (get) => get(authAtom).isLoading
);

export const isAuthenticatedAtom = atom(
  (get) => get(authAtom).isAuthenticated
);

export const accessTokenAtom = atom(
  (get) => get(authAtom).accessToken
);

export const refreshTokenAtom = atom(
  (get) => get(authAtom).refreshToken
);

// Action atoms
export const loginAtom = atom(
  null,
  (get, set, { user, accessToken, refreshToken }: { user: User; accessToken: string; refreshToken: string }) => {
    set(authAtom, { type: 'LOGIN', payload: { user, accessToken, refreshToken } });
  }
);

export const logoutAtom = atom(
  null,
  (get, set) => {
    set(authAtom, { type: 'LOGOUT' });
  }
);

export const autoConnectAtom = atom(
  null,
  (get, set) => {
    set(authAtom, { type: 'AUTO_CONNECT' });
  }
);

export const setBalanceAtom = atom(
  null,
  (get, set, balance: Balance) => {
    set(authAtom, { type: 'SET_BALANCE', payload: { balance } });
  }
);

export const clearBalanceAtom = atom(
  null,
  (get, set) => {
    set(authAtom, { type: 'CLEAR_BALANCE' });
  }
);