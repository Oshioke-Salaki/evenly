"use client";

import { useEffect, useState } from "react";
import {
  Wallet,
  LogOut,
  ChevronDown,
  Plus,
  Copy,
  Send,
  User,
} from "lucide-react";
import AddFundsModal from "@/components/AddFundsModal";
import SendMoneyModal from "@/components/SendMoneyModal";
import { formatBalance } from "@/lib/utils";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { shortString } from "starknet";
import { useContractRead } from "@/hooks/useBlockchain";
import { useProfile } from "@/stores/profileStore";
import { getBalanceOf } from "cavos-service-sdk";
import Link from "next/link";

export default function Header() {

  const { user, balance, logout, setBalance } = useProfile();

  const {
    data: username,
    refetch: refetchUsername,
    isLoading: isLoadingUsername,
    isFetching: isFetchingUsername,
  } = useContractRead(BROKE_TOGETHER_ABI, "get_username_by_address", [
    user?.wallet_address,
  ]);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
  const [isSendMoneyModalOpen, setIsSendMoneyModalOpen] = useState(false);

  // Get balance function
  const getBalance = async () => {
    if (!user?.wallet_address) return;

    try {
      // TODO: Change to USDC
      const bal = await getBalanceOf(
        user.wallet_address,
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
  }, [balance, user?.wallet_address]);

  if (!user) {
    return (
      <header className="bg-white/80 backdrop-blur-md border-b border-black/20 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-black rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <h1 className="text-xl font-bold text-black">BrokeTogether</h1>
            </Link>

            {/* Connect Button */}
            <button
              // onClick={openConnectModal}
              className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-200 hover:scale-105"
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

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(type);
      setTimeout(() => setCopySuccess(null), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const handleAddMoney = () => {
    setIsAddFundsModalOpen(true);
    setIsProfileOpen(false);
  };

  const handleSendMoney = () => {
    setIsSendMoneyModalOpen(true);
    setIsProfileOpen(false);
  };

  const handleDisconnect = async () => {
    try {
      // Call logout API to clear cookies
      await fetch("/api/logout", {
        method: "POST",
      });

      logout();
      setIsProfileOpen(false);

      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      // Still logout locally even if API call fails
      logout();
      setIsProfileOpen(false);
      window.location.href = "/login";
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-black/20 sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center border border-secondary/20">
                <User className="w-5 h-5 text-secondary" />
              </div>
              <h1 className="text-xl font-bold text-black">BrokeTogether</h1>
            </div>
          </Link>

          {/* Wallet/Profile Section */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center space-x-2 bg-white border border-black/20 rounded-lg px-4 py-2 hover:bg-gray-50 transition-all duration-200 group"
            >
              <div className="w-7 h-7 bg-black rounded-full flex items-center justify-center">
                <Wallet className="w-3 h-3 text-white" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-black">
                  {formatAddress(user.wallet_address)}
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-black/60 transition-transform duration-200 ${
                  isProfileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-black/20 rounded-2xl shadow-2xl py-2 z-50">
                {/* User Info Section */}
                <div className="px-4 py-3 border-b border-black/20">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-lg font-medium text-black capitalize">
                      {username
                        ? shortString.decodeShortString(username)
                        : "Loading..."}
                    </p>
                    <button
                      onClick={() =>
                        handleCopy(
                          username
                            ? shortString.decodeShortString(username)
                            : "",
                          "username"
                        )
                      }
                      className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                      title="Copy username"
                    >
                      <Copy className="w-3 h-3 text-black/60" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-black/60 font-mono">
                      {formatAddress(user.wallet_address)}
                    </p>
                    <button
                      onClick={() => handleCopy(user.wallet_address, "address")}
                      className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                      title="Copy address"
                    >
                      <Copy className="w-3 h-3 text-black/60" />
                    </button>
                  </div>
                  {copySuccess && (
                    <p className="text-xs text-green-600 mt-1">
                      {copySuccess === "username"
                        ? "Username copied!"
                        : "Address copied!"}
                    </p>
                  )}
                </div>

                {/* Balance Section */}
                <div className="px-4 py-3 border-b border-black/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {/* <DollarSign className="w-4 h-4 text-black/60" /> */}
                      💰
                      <span className="text-sm font-medium text-black">
                        Balance
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-black">
                      {formatBalance(balance?.balance || 0)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="py-2">
                  <button
                    onClick={handleAddMoney}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-200 group"
                  >
                    <Plus className="w-4 h-4 text-black/60 group-hover:text-black" />
                    <span className="text-sm text-black/60 group-hover:text-black">
                      Add funds
                    </span>
                  </button>

                  <button
                    onClick={handleSendMoney}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-200 group"
                  >
                    <Send className="w-4 h-4 text-black/60 group-hover:text-black" />
                    <span className="text-sm text-black/60 group-hover:text-black">
                      Send money
                    </span>
                  </button>

                  <button
                    onClick={handleDisconnect}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-200 group"
                  >
                    <LogOut className="w-4 h-4 text-black/60 group-hover:text-black" />
                    <span className="text-sm text-black/60 group-hover:text-black">
                      Logout
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isProfileOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          onClick={() => setIsProfileOpen(false)}
        />
      )}

      {user && (
        <AddFundsModal
          isOpen={isAddFundsModalOpen}
          onClose={() => setIsAddFundsModalOpen(false)}
          walletAddress={user.wallet_address}
          username={"@zintarh.stark"}
        />
      )}

      {/* Send Money Modal */}
      {user && (
        <SendMoneyModal
          isOpen={isSendMoneyModalOpen}
          onClose={() => setIsSendMoneyModalOpen(false)}
          userAddress={user.wallet_address}
          username={
            username ? shortString.decodeShortString(username) : "Loading..."
          }
        />
      )}
    </header>
  );
}
