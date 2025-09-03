'use client';

import { useAuth } from '@/contexts/AuthContext';
import SignupModal from './ConnectWalletModal';

export default function GlobalConnectModal() {
  const { isConnectModalOpen, closeConnectModal, connect } = useAuth();

  const handleSignup = async (email: string, password: string) => {
    try {
      await connect(email, password);
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  return (
    <SignupModal
      isOpen={isConnectModalOpen}
      onClose={closeConnectModal}
      onSignup={handleSignup}
    />
  );
}
