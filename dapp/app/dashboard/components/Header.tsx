'use client';

import { useState } from 'react';
import { Wallet, User, LogOut, ChevronDown } from 'lucide-react';

interface HeaderProps {
  userAddress: string;
}

export default function Header({ userAddress }: HeaderProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleDisconnect = () => {
    // TODO: Implement wallet disconnect
    console.log('Disconnect wallet');
    setIsProfileOpen(false);
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-black/20 sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-500 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">B</span>
            </div>
            <h1 className="text-xl font-bold text-black">
              BrokeTogether
            </h1>
          </div>

          {/* Wallet/Profile Section */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center space-x-3 bg-white border border-black/20 rounded-2xl px-4 py-3 hover:bg-red-50 transition-all duration-200 group"
            >
              <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-black">
                  {formatAddress(userAddress)}
                </p>
                <p className="text-xs text-black/60">
                  Connected
                </p>
              </div>
              <ChevronDown className={`w-4 h-4 text-black/60 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-black/20 rounded-2xl shadow-2xl py-2 z-50">
                <div className="px-4 py-3 border-b border-black/20">
                  <p className="text-sm font-medium text-black">
                    {formatAddress(userAddress)}
                  </p>
                  <p className="text-xs text-black/60">
                    Wallet Connected
                  </p>
                </div>
                
                <button
                  onClick={handleDisconnect}
                  className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-red-50 transition-colors duration-200 group"
                >
                  <LogOut className="w-4 h-4 text-black/60 group-hover:text-red-500" />
                  <span className="text-sm text-black/60 group-hover:text-red-500">
                    Disconnect Wallet
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Backdrop for mobile */}
      {isProfileOpen && (
        <div 
          className="fixed inset-0 z-30 md:hidden"
          onClick={() => setIsProfileOpen(false)}
        />
      )}
    </header>
  );
}
