"use client";

import { useState } from "react";
import { Modal, ModalContent } from "@/components/ui/modal";
import useCavos from "@/hooks/useCavos";
import { useProfile } from "@/stores/profileStore";
import { BROKE_TOGETHER_CA, MOCK_USDC_CA } from "@/lib/utils";
import { cairo } from "starknet";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { TxResult } from "@/lib/types";

interface SendMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAddress: string;
  username: string;
}

export default function SendMoneyModal({
  isOpen,
  onClose,
  userAddress,
  username,
}: SendMoneyModalProps) {
  const router = useRouter();
  const { cavosAuth } = useCavos();
  const { address, accessToken } = useProfile();
  const setBalance = useProfile().setBalance;
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setIsLoading] = useState(false);

  const handleSend = async () => {
    // TODO: Implement send money functionality
    if (!address || !accessToken) {
      toast.error("Please signin to your account to continue");
      router.push("/login");
      return;
    }
    if (!recipient.trim() || !amount.trim()) return;

    setIsLoading(true);
    try {
      const result: TxResult = await cavosAuth.executeCalls(
        address,
        [
          {
            contractAddress: MOCK_USDC_CA,
            entrypoint: "transfer",
            calldata: [recipient, cairo.uint256(Number(amount) * 1000000)],
          },
        ],
        accessToken
      );

      if (result && result.txHash) {
        console.log(result);
        toast.success("Tokens sent successfully!");
        setBalance(null);
        onClose();
      }
      if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error adding friend:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="sm:max-w-lg bg-white text-black">
        <div className="p-6 space-y-5">
          {/* Title */}
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-black">Send Money</h2>
          </div>

          <div className="space-y-3">
            <div className="space-y-4">
              <label className="block text-sm font-medium text-black mb-2">
                Recipient Address
              </label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Enter address"
                className="w-full px-4 py-2 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              />
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-black mb-2">
                Amount
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-4 py-2 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={loading}
            className="w-full bg-black hover:bg-gray-800 text-white py-2 rounded-xl font-semibold text-base transition-colors duration-200"
          >
            {loading ? "Sending..." : "Send funds"}
          </button>
        </div>
      </ModalContent>
    </Modal>
  );
}
