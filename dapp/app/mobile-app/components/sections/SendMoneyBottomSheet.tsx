"use client";

import { useState } from "react";
import { BottomSheet } from "../ui/BottomSheet";

interface SendMoneyBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSendMoney?: (sendData: SendData) => void;
}

interface SendData {
  recipient: string;
  amount: string;
}

export function SendMoneyBottomSheet({
  open,
  onOpenChange,
  onSendMoney,
}: SendMoneyBottomSheetProps) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setIsLoading] = useState(false);

  const handleSend = () => {
    if (!recipient.trim() || !amount.trim()) return;

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      onSendMoney?.({ recipient, amount });
      
      // Reset form
      setRecipient("");
      setAmount("");
      setIsLoading(false);
      onOpenChange(false);
    }, 1000);
  };

  const handleClose = () => {
    setRecipient("");
    setAmount("");
    onOpenChange(false);
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title="Send Money"
      subtitle=""
      description=""
      showHeader={true}
      showUpload={false}
      showStar={false}
    >
      <div className="space-y-5">
        {/* Recipient Address */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="Enter address"
            className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* Amount */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={loading}
          className="w-full bg-black hover:bg-gray-800 text-white py-2 rounded-xl font-semibold text-base transition-colors duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {loading ? "Sending..." : "Send funds"}
        </button>
      </div>
    </BottomSheet>
  );
}
