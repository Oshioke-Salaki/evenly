"use client";

import { useState, useEffect } from "react";
import { AlertCircle, X } from "lucide-react";
import useCavos from "@/hooks/useCavos";
import { useProfile } from "@/stores/profileStore";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { MOCK_USDC_CA } from "@/lib/utils";
import { TxResult } from "@/lib/types";
import { cairo } from "starknet";
import { BottomSheet } from "../ui/BottomSheet";

interface FaucetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FaucetModal({ isOpen, onClose }: FaucetModalProps) {
  const router = useRouter();
  const { address, accessToken, username } = useProfile();
  const [isDesktop, setIsDesktop] = useState(false);

  const { cavosAuth } = useCavos();
  const [isLoading, setIsLoading] = useState(false);
  const [faucetSuccess, setFaucetSuccess] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const handleFaucet = async () => {
    if (!address || !accessToken) {
      toast.error("Please signin to your account to continue");
      router.push("/login");
      return;
    }
    setIsLoading(true);

    try {
      const call = {
        contractAddress: MOCK_USDC_CA,
        entrypoint: "faucet",
        calldata: [cairo.uint256(20000000)],
      };

      const result: TxResult = await cavosAuth.executeCalls(
        address,
        [call],
        accessToken
      );

      if (result && result.txHash) {
        console.log(result);
        setFaucetSuccess(true);
        toast.success("Tokens sent successfully!");
        onClose();
      }
      if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error sending tokens");
      toast.error("Failed to send tokens. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const FaucetContent = () => (
    <div className="space-y-6">
      {/* Faucet Icon */}
      <div className="text-center text-6xl">🚰</div>

      {/* Username */}
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-900">{username}</h3>
      </div>

      {/* Wallet Address */}
      <div className="text-center">
        <p className="font-mono text-sm text-gray-600 break-all px-2">
          {address}
        </p>
      </div>

      {/* Send Button */}
      <div className="text-center">
        <button
          onClick={handleFaucet}
          disabled={isLoading}
          className="w-full bg-[#B3DE01] hover:bg-[#A3CE01] text-black px-6 py-3 rounded-xl font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Sending..." : "Send USDC"}
        </button>
        {faucetSuccess && (
          <p className="text-green-600 text-sm mt-2">Tokens sent!</p>
        )}
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-800 text-sm mb-1">
              Important
            </h4>
            <p className="text-gray-700 text-sm">
              Get USDC test tokens for free. These are test tokens only and have no real value.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (isDesktop) {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div 
          className="fixed inset-0 bg-black/50" 
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900">Get Test Tokens</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="p-6">
            <FaucetContent />
          </div>
        </div>
      </div>
    );
  }

  return (
    <BottomSheet
      open={isOpen}
      onOpenChange={onClose}
      title="Get Test Tokens"
      description="Get USDC test tokens for free. These are test tokens only and have no real value."
    >
      <FaucetContent />
    </BottomSheet>
  );
}
