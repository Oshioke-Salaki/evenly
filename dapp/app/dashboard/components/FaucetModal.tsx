"use client";

import { useState } from "react";
import { Modal, ModalContent } from "@/components/ui/modal";
import { AlertCircle } from "lucide-react";
import useCavos from "@/hooks/useCavos";
import { useProfile } from "@/stores/profileStore";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { MOCK_USDC_CA } from "@/lib/utils";
import { TxResult } from "@/lib/types";
import { formatAmount } from "cavos-service-sdk";
import { cairo } from "starknet";

interface FaucetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function FaucetModal({ isOpen, onClose }: FaucetModalProps) {
  const router = useRouter();
  const { address, accessToken, username } = useProfile();

  const { cavosAuth } = useCavos();
  const [isLoading, setIsLoading] = useState(false);
  const [faucetSuccess, setFaucetSuccess] = useState(false);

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
  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="sm:max-w-lg bg-white text-black">
        <div className="p-6 space-y-4">
          {/* QR Code Section */}
          <div className="text-center text-[100px]">🚰</div>

          {/* Username */}
          <div className="text-center">
            <h2 className="text-xl font-medium text-black">{username}</h2>
          </div>

          {/* Wallet Address */}
          <div className="text-center">
            <p className="font-mono text-base text-black leading-relaxed break-all px-4">
              {address}
            </p>
          </div>

          {/* Copy Address Button */}
          <div className="text-center">
            <button
              onClick={handleFaucet}
              disabled={isLoading}
              className="bg-black hover:bg-gray-900 text-white px-6 py-2 rounded-lg flex items-center space-x-2 mx-auto transition-colors duration-200"
            >
              {isLoading ? "Sending..." : "Send USDC"}
            </button>
            {faucetSuccess && (
              <p className="text-green-600 text-sm mt-2">Tokens sent!</p>
            )}
          </div>

          {/* Important Notice */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-800 text-sm mb-1">
                  Important
                </h4>
                <p className="text-gray-700 text-sm">Get USDC tokens</p>
              </div>
            </div>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}

export default FaucetModal;
