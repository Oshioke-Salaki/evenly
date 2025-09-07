"use client";

import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Copy,
  Check,
  DollarSign,
  RefreshCcw,
} from "lucide-react";
import { useProfile } from "@/stores/profileStore";
import { formatBalance, MOCK_USDC_CA } from "@/lib/utils";
import { useEffect, useState } from "react";
import { getBalanceOf } from "cavos-service-sdk";
import AddFundsModal from "@/components/AddFundsModal";
import SendMoneyModal from "@/components/SendMoneyModal";
import FaucetModal from "./FaucetModal";
import { useContractRead } from "@/hooks/useBlockchain";
import { ERC20_ABI } from "@/abi/erc20_abi";

export default function UserBalance() {
  const { address, username } = useProfile();
  const [copySuccess, setCopySuccess] = useState(false);
  const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
  const [isSendMoneyModalOpen, setIsSendMoneyModalOpen] = useState(false);
  const [isFaucetModalOpen, setIsFaucetModalOpen] = useState(false);
  const {
    data: balance,
    refetch: refetchBalance,
    isLoading: isLoadingBalance,
    isFetching: isFetchingBalance,
  } = useContractRead(MOCK_USDC_CA, ERC20_ABI, "balance_of", [address]);

  useEffect(() => {
    console.log(balance);
  }, []);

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
      console.error("Failed to copy address: ", err);
    }
  };

  if (!address) {
    return null;
  }

  return (
    <div className="balance-card financial-card p-4 lg:p-8 relative overflow-hidden">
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
              <p className="text-sm text-black/60 capitalize">
                {username ? username : "@zintarh.stark"}
              </p>
            </div>
          </div>

          <button
            className="bg-white border border-black/20 text-black hover:text-black px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isFetchingBalance || isLoadingBalance}
            onClick={() => refetchBalance()}
          >
            <RefreshCcw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>

        {/* Balance Display */}
        <div className="mb-8">
          {isLoadingBalance || isFetchingBalance ? (
            <div className="space-y-2">
              {/* Glowing box for main balance */}
              <div className="h-10 w-40 bg-gray-200 rounded-lg animate-pulse"></div>
              {/* Glowing box for sub balance */}
              <div className="h-4 w-24 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          ) : (
            <>
              <p className="text-4xl font-bold text-black mb-2">
                {formatBalance(Number(balance) / 1000000 || 0)} USDC
              </p>
              <p className="text-black/60 text-sm">
                ≈ ${formatBalance(Number(balance) / 1000000 || 0)}
              </p>
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-4 lg:text-base text-[11px]">
          <button
            onClick={() => setIsAddFundsModalOpen(true)}
            className="bg-white hover:bg-gray-50 border border-black/20 text-black hover:text-black px-3 lg:px-6 py-2 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-1 lg:space-x-2"
          >
            <ArrowDownRight className="lg:w-4 lg:h-4 w-3 h-3" />
            <span>Add Funds</span>
          </button>
          <button
            onClick={() => setIsSendMoneyModalOpen(true)}
            className="bg-white hover:bg-gray-50 border border-black/20 text-black hover:text-black px-3 lg:px-6 py-2 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-1 lg:space-x-2"
          >
            <ArrowUpRight className="lg:w-4 lg:h-4 w-3 h-3" />
            <span>Send Money</span>
          </button>
          {/* TODO: Remove later */}
          <button
            onClick={() => setIsFaucetModalOpen(true)}
            className="bg-white hover:bg-gray-50 border border-black/20 text-black hover:text-black px-3 lg:px-6 py-2 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-1 lg:space-x-2"
          >
            <ArrowDownRight className="lg:w-4 lg:h-4 w-3 h-3" />
            <span>Faucet</span>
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

      <FaucetModal
        isOpen={isFaucetModalOpen}
        onClose={() => setIsFaucetModalOpen(false)}
      />
    </div>
  );
}
