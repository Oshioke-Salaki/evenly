'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

interface ConnectButtonProps {
  variant?: 'default' | 'outline' | 'destructive' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  children?: React.ReactNode;
}

export default function ConnectButton({ 
  variant = 'default', 
  size = 'default', 
  className = '',
  children = 'Connect Wallet'
}: ConnectButtonProps) {
  const { openConnectModal } = useAuth();

  return (
    <Button
      onClick={openConnectModal}
      variant={variant}
      size={size}
      className={className}
    >
      {children}
    </Button>
  );
}
