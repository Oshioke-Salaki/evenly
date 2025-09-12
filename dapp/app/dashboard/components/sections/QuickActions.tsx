"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CreditCard, Droplets, Send } from "lucide-react";
import { FaucetModal } from "./FaucetModal";
import AddFundsModal from "./AddFundsModal";
import { useProfile } from "@/stores/profileStore";

export function QuickActions() {
  const router = useRouter();
  const { address, username } = useProfile();
  const [showFaucet, setShowFaucet] = useState(false);
  const [showAddFundsModal, setShowAddFundsModal] = useState(false);

  const actions = [
    {
      id: "create-group",
      title: "Create group",
      subtitle: "",
      icon: Plus,
      color: "bg-black",
      onClick: () => router.push("/dashboard/create-group"),
    },
    {
      id: "fund-wallet",
      title: "Fund wallet",
      subtitle: "",
      icon: CreditCard,
      color: "bg-black",
      onClick: () => setShowAddFundsModal(true),
    },
    {
      id: "send-money",
      title: "Send money",
      subtitle: "",
      icon: Send,
      color: "bg-black",
      onClick: () => router.push("/dashboard/send-money"),
    },
    // {
    //   id: "faucet",
    //   title: "Faucet",
    //   subtitle: "",
    //   icon: Droplets,
    //   color: "bg-[#B3DE01]",
    //   onClick: () => setShowFaucet(true),
    // },
  ];

  return (
    <>
      <div className="px-4 py-3 lg:py-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={action.onClick}
                className="bg-white rounded-2xl p-2 lg:p-6 border border-gray-100 hover:shadow-sm transition-all duration-200 active:scale-95"
              >
                <div className="text-center">
                  <div
                    className={`lg:w-10 w-9 h-9 lg:h-10 rounded-xl flex items-center justify-center text-white mx-auto mb-3 ${action.color}`}
                  >
                    <Icon className="lg:w-5 w-4 h-4 lg:h-5" />
                  </div>
                  <h3 className="font-medium text-gray-900  text-xs lg:text-sm">
                    {action.title}
                  </h3>
                  <p className="text-xs lg:text-sm hidden lg:flex text-gray-500 mt-1">
                    {action.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Faucet Modal */}
      <FaucetModal isOpen={showFaucet} onClose={() => setShowFaucet(false)} />
      {address && username && (
        <AddFundsModal
          isOpen={showAddFundsModal}
          onClose={() => setShowAddFundsModal(false)}
          walletAddress={address}
          username={username}
        />
      )}
    </>
  );
}
