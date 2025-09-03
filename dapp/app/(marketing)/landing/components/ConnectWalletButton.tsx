'use client';

import { useState } from 'react';
import { PrimaryButton } from './Shared';
import SignupModal from '@/components/ConnectWalletModal';

interface ConnectWalletButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ConnectWalletButton({ className = "", size = "md" }: ConnectWalletButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSignup = (email: string, password: string) => {
    console.log('User signed up with:', email);
    // TODO: Implement actual signup logic
    // This could include:
    // - Creating user account with Cavos
    // - Setting up Starknet wallet
    // - Updating app state
    // - Redirecting to dashboard
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsModalOpen(true);
    }
  };

  return (
    <>
      <PrimaryButton
        onClick={() => setIsModalOpen(true)}
        onKeyDown={handleKeyDown}
        size={size}
        className={className}
        aria-label="Connect your wallet to get started"
      >
        Get Started
      </PrimaryButton>

      <SignupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSignup={handleSignup}
      />
    </>
  );
}
