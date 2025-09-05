"use client";

import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Copy,
  Check,
  DollarSign,
} from "lucide-react";
import { useProfile } from "@/stores/profileStore";
import { formatBalance } from "@/lib/utils";
import { useEffect, useState } from "react";
import { getBalanceOf } from "cavos-service-sdk";
import AddFundsModal from "@/components/AddFundsModal";
import SendMoneyModal from "@/components/SendMoneyModal";

export default function UserBalance() {
  const {address, username} = useProfile();

  const balance = useProfile().balance;
  const setBalance = useProfile().setBalance;
  const [copySuccess, setCopySuccess] = useState(false);
  const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
  const [isSendMoneyModalOpen, setIsSendMoneyModalOpen] = useState(false);

 

  // Get balance function
  const getBalance = async () => {
    if (address) return;

    try {
      // TODO: Change to USDC
      const bal = await getBalanceOf(
       address,
        "0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d",
        "18",
        process.env.NEXT_PUBLIC_CAVOS_ORG_SECRET!
      );
      setBalance(bal);
      console.log("STRK Balance:", bal);
    } catch (error) {
      console.error("Balance check failed:", error);
    }
  };

  useEffect(() => {
    if (!balance) {
      getBalance();
    }
  }, [balance, address]);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleCopyAddress = async () => {
    if (address) return;
    
    try {
      await navigator.clipboard.writeText(address);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy address: ', err);
    }
  };

  if (!address) {
    return null;
  }

  return (
    <div className="balance-card financial-card p-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gray-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gray-300 rounded-full blur-2xl"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-secondary/10 border border-secondary/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-secondary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-black flex items-center space-x-2">
                <span>{formatAddress(address)}</span>
                <button
                  onClick={handleCopyAddress}
                  className="p-1 hover:bg-gray-100 rounded transition-colors duration-200"
                  title="Copy address"
                >
                  {copySuccess ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-black/60" />
                  )}
                </button>
              </h3>
              <p className="text-sm text-black/60">
                {username ? username : "@zintarh.stark"}
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center space-x-2 text-black">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-semibold">+2.4%</span>
            </div>
            <p className="text-xs text-black/50 mt-1">Last 24h</p>
          </div>
        </div>

        {/* Balance Display */}
        <div className="mb-8">
          <p className="text-4xl font-bold text-black mb-2">
            {formatBalance(balance?.balance || 0)}
          </p>
          <p className="text-black/60 text-sm">
            ≈ {formatBalance(balance?.balance || 0)}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setIsAddFundsModalOpen(true)}
            className="bg-white hover:bg-gray-50 border border-black/20 text-black hover:text-black px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Add Funds</span>
          </button>
          <button 
            onClick={() => setIsSendMoneyModalOpen(true)}
            className="bg-white hover:bg-gray-50 border border-black/20 text-black hover:text-black px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2"
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>Send Money</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <AddFundsModal
        isOpen={isAddFundsModalOpen}
        onClose={() => setIsAddFundsModalOpen(false)}
        walletAddress={address || ""}
        username={username || ""}
      />
      <SendMoneyModal
        isOpen={isSendMoneyModalOpen}
        onClose={() => setIsSendMoneyModalOpen(false)}
        userAddress={address || ""}
        username={username || ""}
      />
    </div>
  );
}
