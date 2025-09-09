"use client";

import { AppHeader } from "../components/navigation/AppHeader";
import { User, LogOut, Copy, Check } from "lucide-react";
import { useProfile } from "@/stores/profileStore";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BottomNav } from "../components/navigation/BottomNav";

export default function SettingsPage() {
  const { user, address, username, accessToken } = useProfile();
  const [copySuccess, setCopySuccess] = useState(false);
  const router = useRouter();

  const handleCopyAddress = async () => {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy address: ", err);
    }
  };

  const handleLogout = () => {
    console.log("Logging out...");
    // Clear profile data and redirect to login
    // This would typically clear the store and redirect
    router.push("/login");
  };

  const formatAddress = (address: string) => {
    if (!address) return "Not connected";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <AppHeader title="Settings" />
      
      <main className="px-4 py-6 lg:max-w-lg lg:mx-auto">
        {/* User Profile Section */}
        <div className="bg-white rounded-3xl p-6 mb-6">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">{username || "User"}</h2>
            <p className="text-gray-500">Connected Account</p>
          </div>

          {/* User Details */}
          <div className="space-y-4">
            {/* Username */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-gray-600">Username</p>
                <p className="text-gray-900 font-semibold">{username || "Not set"}</p>
              </div>
            </div>

            {/* Wallet Address */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Wallet Address</p>
                <p className="text-gray-900 font-mono text-sm break-all">
                  {address ? formatAddress(address) : "Not connected"}
                </p>
              </div>
              {address && (
                <button
                  onClick={handleCopyAddress}
                  className="ml-3 p-2 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {copySuccess ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-600" />
                  )}
                </button>
              )}
            </div>

         
          </div>
        </div>


        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full bg-white rounded-3xl p-6 flex items-center space-x-4 hover:bg-red-50 transition-colors"
        >
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <LogOut className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="font-medium text-red-600">Logout</h3>
            <p className="text-sm text-gray-500">Sign out of your account</p>
          </div>
        </button>
      </main>

      <BottomNav />
    </div>
  );
}
