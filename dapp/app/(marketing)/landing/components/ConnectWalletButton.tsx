'use client';

import { useAuth } from '@/contexts/AuthContext';
import { PrimaryButton } from './Shared';

interface ConnectWalletButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ConnectWalletButton({ className = "", size = "md" }: ConnectWalletButtonProps) {
  const { openConnectModal } = useAuth();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openConnectModal();
    }
  };

  return (
    <PrimaryButton
      onClick={openConnectModal}
      onKeyDown={handleKeyDown}
      size={size}
      className={className}
      aria-label="Connect your wallet to get started"
    >
      Get Started
    </PrimaryButton>
  );
}
