"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/stores/profileStore";
import { User, Check, X, Loader2 } from "lucide-react";
import useCavos from "@/hooks/useCavos";
import { BROKE_TOGETHER_CA, checkUsernameStatus } from "@/lib/utils";
import toast from "react-hot-toast";
import { TxResult } from "@/lib/types";

export default function UsernameSetupPage() {
  const router = useRouter();
  const { user, address, accessToken, setUsername, setAccessToken } =
    useProfile();

  const { cavosAuth } = useCavos();

  const [username, setUsernameState] = useState("");
  const [status, setStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "error"
  >("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (username.length < 3) {
      setStatus("idle");
      return;
    }

    setStatus("checking");
    const timer = setTimeout(async () => {
      const result = await checkUsernameStatus(username);
      setStatus(result.status);
    }, 500);

    return () => clearTimeout(timer);
  }, [username]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!address || !accessToken) {
      toast.error("Please signin to your account to continue");
      router.push("/login");
      return;
    }

    if (status !== "available") return;

    setIsSubmitting(true);

    try {
      const call = {
        contractAddress: BROKE_TOGETHER_CA,
        entrypoint: "register_username",
        calldata: [username.toLowerCase()],
      };

      const result: TxResult = await cavosAuth.executeCalls(
        address,
        [call],
        accessToken
      );

      if (result && result.txHash && result.accessToken) {
        setAccessToken(result.accessToken);

        setUsername(username);
        toast.success("Username set successfully!");
        router.push("/dashboard");
      }
      if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error setting username:");
      toast.error("Failed to set username. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getIcon = () => {
    switch (status) {
      case "checking":
        return <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />;
      case "available":
        return <Check className="w-6 h-6 text-green-500" />;
      case "taken":
        return <X className="w-4 h-4 text-red-500" />;
      case "error":
        return <X className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mx-auto mb-3">
              <User className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-black mb-1">
              Choose Username
            </h2>
            <p className="text-gray-600 text-sm">Pick a unique username</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsernameState(e.target.value)}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent"
                placeholder="username"
                maxLength={20}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {getIcon()}
              </div>
            </div>

            {status === "taken" && (
              <p className="text-red-600 text-sm mb-8">Username taken</p>
            )}

            {status === "error" && (
              <div className="text-red-600 text-sm mb-8">
                <p>Error checking username. Please try again.</p>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("checking");
                    // Trigger the check again
                    const timer = setTimeout(async () => {
                      const result = await checkUsernameStatus(username);
                      setStatus(result.status);
                    }, 100);
                  }}
                  className="mt-2 text-blue-600 hover:text-blue-700 underline"
                >
                  Retry
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={status !== "available" || isSubmitting}
              className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Setting up..." : "Continue"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
