"use client";

import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AppHeader } from "../components/navigation/AppHeader";
import { useProfile } from "@/stores/profileStore";
import useCavos from "@/hooks/useCavos";
import { MOCK_USDC_CA } from "@/lib/utils";
import { cairo } from "starknet";
import { TxResult } from "@/lib/types";
import toast from "react-hot-toast";

function SendMoneyPageContent() {
  const router = useRouter();
  const { cavosAuth } = useCavos();
  const { address, accessToken, setBalance } = useProfile();

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setIsLoading] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const handleSend = async () => {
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
        toast.success("Tokens sent successfully!");
        setBalance(null);
        router.back();
      }
      if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error sending money:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader title="Send Money" onBack={handleBack} showBack={true} />

      <main className="px-4 py-6">
        <div className="px-4 py-6 bg-white rounded-2xl lg:max-w-lg lg:mx-auto">
          <div className="space-y-5">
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
                  className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent transition-all duration-200"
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
                  className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={loading}
              className="w-full bg-black hover:bg-gray-800 text-white py-3 rounded-full font-semibold text-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />
                  Sending...
                </>
              ) : (
                "Send funds"
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SendMoneyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#B3DE01]" />
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      <SendMoneyPageContent />
    </Suspense>
  );
}
