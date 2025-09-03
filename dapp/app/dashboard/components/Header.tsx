'use client';

import { useState } from 'react';
import { Wallet, User, LogOut, ChevronDown, Plus, Copy, Eye, DollarSign } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AddFundsModal from '@/components/AddFundsModal';

export default function Header() {
  const { user, disconnect, openConnectModal } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);

  if (!user) {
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

            {/* Connect Button */}
            <button
              onClick={openConnectModal}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-200 hover:scale-105"
            >
              Connect Wallet
            </button>
          </div>
        </div>
      </header>
    );
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(type);
      setTimeout(() => setCopySuccess(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleAddMoney = () => {
    setIsAddFundsModalOpen(true);
    setIsProfileOpen(false);
  };

  const handleViewBalance = () => {
    // TODO: Implement view balance functionality
    console.log('View balance clicked');
    setIsProfileOpen(false);
  };

  const handleDisconnect = () => {
    disconnect();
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
                  {formatAddress(user.address)}
                </p>
                <p className="text-xs text-black/60">
                  Connected
                </p>
              </div>
              <ChevronDown className={`w-4 h-4 text-black/60 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-black/20 rounded-2xl shadow-2xl py-2 z-50">
                {/* User Info Section */}
                <div className="px-4 py-3 border-b border-black/20">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-black">
                      {user.username}
                    </p>
                    <button
                      onClick={() => handleCopy(user.username, 'username')}
                      className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                      title="Copy username"
                    >
                      <Copy className="w-3 h-3 text-black/60" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-black/60 font-mono">
                      {formatAddress(user.address)}
                    </p>
                    <button
                      onClick={() => handleCopy(user.address, 'address')}
                      className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                      title="Copy address"
                    >
                      <Copy className="w-3 h-3 text-black/60" />
                    </button>
                  </div>
                  {copySuccess && (
                    <p className="text-xs text-green-600 mt-1">
                      {copySuccess === 'username' ? 'Username copied!' : 'Address copied!'}
                    </p>
                  )}
                </div>

                {/* Balance Section */}
                <div className="px-4 py-3 border-b border-black/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4 text-black/60" />
                      <span className="text-sm font-medium text-black">Balance</span>
                    </div>
                    <span className="text-sm font-semibold text-black">
                      {formatBalance(user.balance)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="py-2">
                  <button
                    onClick={handleAddMoney}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-red-50 transition-colors duration-200 group"
                  >
                    <Plus className="w-4 h-4 text-black/60 group-hover:text-red-500" />
                    <span className="text-sm text-black/60 group-hover:text-red-500">
                      Add Money
                    </span>
                  </button>

                  <button
                    onClick={handleViewBalance}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-200 group"
                  >
                    <Eye className="w-4 h-4 text-black/60 group-hover:text-black" />
                    <span className="text-sm text-black/60 group-hover:text-black">
                      View Full Balance
                    </span>
                  </button>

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

      {/* Add Funds Modal */}
      {user && (
        <AddFundsModal
          isOpen={isAddFundsModalOpen}
          onClose={() => setIsAddFundsModalOpen(false)}
          walletAddress={user.address}
        />
      )}
    </header>
  );
}
