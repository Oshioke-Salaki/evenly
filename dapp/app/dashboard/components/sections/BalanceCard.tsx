"use client";

import { useState } from "react";
import { Plus, Copy, Check, RefreshCcw } from "lucide-react";
import { useProfile } from "@/stores/profileStore";
import { formatBalance, normalizeAddress, USDC_CA } from "@/lib/utils";
import { useContractRead } from "@/hooks/useBlockchain";
import { ERC20_ABI } from "@/abi/erc20_abi";
import AddFundsModal from "@/components/AddFundsModal";
import SendMoneyModal from "@/components/SendMoneyModal";
import { FaucetModal } from "./FaucetModal";

interface BalanceCardProps {
  onCreateGroup?: () => void;
}

export function BalanceCard({ onCreateGroup }: BalanceCardProps) {
  const { address, username } = useProfile();
  const [showBalance, setShowBalance] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
  const [isSendMoneyModalOpen, setIsSendMoneyModalOpen] = useState(false);
  const [isFaucetModalOpen, setIsFaucetModalOpen] = useState(false);

  const {
    data: balance,
    refetch: refetchBalance,
    isLoading: isLoadingBalance,
    isFetching: isFetchingBalance,
  } = useContractRead(USDC_CA, ERC20_ABI, "balance_of", [address]);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleCopyAddress = async () => {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(normalizeAddress(address));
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
    <>
      <div className="bg-gradient-to-br from-gray-800 to-black mx-4 mb-6 rounded-3xl p-6 text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gray-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gray-300 rounded-full blur-2xl"></div>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-start space-x-3">
              <div>
                <h3 className="text-lg lg:text-xl font-semibold text-white flex items-center space-x-2">
                  <span>{formatAddress(address)}</span>
                  <button
                    onClick={handleCopyAddress}
                    className="p-1 hover:bg-white/20 rounded transition-colors duration-200"
                    title="Copy address"
                  >
                    {copySuccess ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-white/60" />
                    )}
                  </button>
                </h3>
                <p className="text-xs lg:text-sm text-white/60 capitalize">
                  {username ? username : "@zintarh.stark"}
                </p>
              </div>
            </div>

            <button
              className="bg-white/20 border border-white/30 text-white hover:text-white px-2 py-1 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-xs lg:text-base disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={isFetchingBalance || isLoadingBalance}
              onClick={() => refetchBalance()}
            >
              <RefreshCcw className="lg:w-4 w-3 h-3 lg:h-4" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="mb-8 flex justify-between items-start lg:items-center">
            <div>
              {isLoadingBalance || isFetchingBalance ? (
                <div className="space-y-2">
                  <div className="h-10 w-40 bg-white/20 rounded-lg animate-pulse"></div>
                  <div className="h-4 w-24 bg-white/20 rounded-lg animate-pulse"></div>
                </div>
              ) : (
                <>
                  <p className="text-2xl lg:text-5xl font-bold text-white mb-2">
                    {showBalance
                      ? `${formatBalance(Number(balance) / 10000 || 0)} USDC`
                      : "•••••"}
                  </p>
                  <p className="text-white/60 text-sm lg:text-base">
                    ≈ {formatBalance(Number(balance) / 10000 || 0)}
                  </p>
                </>
              )}
            </div>
            <button
              onClick={onCreateGroup}
              className="bg-[#B3DE01] rounded-full p-2 lg:p-3 hover:bg-white/30 transition-colors"
            >
              <Plus className="w-5 h-5 lg:w-8 lg:h-8 text-black font-extrabold" />
            </button>
          </div>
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
    </>
  );
}
