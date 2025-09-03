'use client';

import { DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function UserBalance() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }
  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="balance-card financial-card p-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-500 rounded-full blur-2xl"></div>
      </div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-black">
                USDC Balance
              </h3>
              <p className="text-sm text-black/60">
                Available Balance
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center space-x-2 text-red-500">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-semibold">+2.4%</span>
            </div>
            <p className="text-xs text-black/50 mt-1">
              Last 24h
            </p>
          </div>
        </div>

        {/* Balance Display */}
        <div className="mb-8">
                      <p className="text-4xl font-bold text-black mb-2">
              {formatBalance(user.balance)}
            </p>
            <p className="text-black/60 text-sm">
              ≈ {formatBalance(user.balance)} USDC
            </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button className="bg-white hover:bg-red-50 border border-black/20 text-black hover:text-red-500 px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
            <ArrowUpRight className="w-4 h-4" />
            <span>Add Funds</span>
          </button>
          <button className="bg-white hover:bg-red-50 border border-black/20 text-black hover:text-red-500 px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
            <ArrowDownRight className="w-4 h-4" />
            <span>Send Money</span>
          </button>
        </div>
      </div>
    </div>
  );
}
