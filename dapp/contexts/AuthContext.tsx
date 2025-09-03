'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  address: string;
  username: string;
  balance: number;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  isConnected: boolean;
  isLoading: boolean;
  connect: (email: string, password: string) => Promise<void>;
  disconnect: () => void;
  updateBalance: (newBalance: number) => void;
  openConnectModal: () => void;
  closeConnectModal: () => void;
  isConnectModalOpen: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('brokeTogether_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('brokeTogether_user');
      }
    }
  }, []);

  const connect = async (email: string, password: string) => {
    setIsLoading(true);
    
    try {
      // Simulate API call for authentication
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock user data (in real app, this would come from API)
      const newUser: User = {
        address: `0x${Math.random().toString(16).substring(2, 10)}...${Math.random().toString(16).substring(2, 6)}`,
        username: email.split('@')[0],
        balance: 1250.75,
        email: email
      };
      
      setUser(newUser);
      localStorage.setItem('brokeTogether_user', JSON.stringify(newUser));
      setIsConnectModalOpen(false);
    } catch (error) {
      console.error('Authentication failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    setUser(null);
    localStorage.removeItem('brokeTogether_user');
    setIsConnectModalOpen(false);
  };

  const updateBalance = (newBalance: number) => {
    if (user) {
      const updatedUser = { ...user, balance: newBalance };
      setUser(updatedUser);
      localStorage.setItem('brokeTogether_user', JSON.stringify(updatedUser));
    }
  };

  const openConnectModal = () => {
    setIsConnectModalOpen(true);
  };

  const closeConnectModal = () => {
    setIsConnectModalOpen(false);
  };

  const value: AuthContextType = {
    user,
    isConnected: !!user,
    isLoading,
    connect,
    disconnect,
    updateBalance,
    openConnectModal,
    closeConnectModal,
    isConnectModalOpen
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
