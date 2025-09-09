"use client";

import { AppHeader } from "../components/navigation/AppHeader";
import { Plus, Users, CreditCard, Receipt } from "lucide-react";
import { BottomNav } from "../components/navigation/BottomNav";

export default function MobileAppAdd() {
  const handleNotificationClick = () => {
    console.log("Notifications clicked");
  };

  const handleMenuClick = () => {
    console.log("Menu clicked");
  };

  const actions = [
    {
      id: "add-bill",
      title: "Add Bill",
      subtitle: "Split expenses with friends",
      icon: Plus,
      color: "bg-blue-500",
    },
    {
      id: "create-group",
      title: "Create Group",
      subtitle: "Start a new group",
      icon: Users,
      color: "bg-[#B3DE01]",
    },
    {
      id: "send-money",
      title: "Send Money",
      subtitle: "Quick transfer",
      icon: CreditCard,
      color: "bg-purple-500",
    },
    {
      id: "add-receipt",
      title: "Add Receipt",
      subtitle: "Upload receipt photo",
      icon: Receipt,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <AppHeader
        title="Add New"
        // onNotificationClick={handleNotificationClick}
        onMenuClick={handleMenuClick}
      />

      {/* Main Content */}
      <main className="pt-4">
        <div className="px-4 space-y-3">
          {actions.map((action) => (
            <button
              key={action.id}
              className="w-full bg-white rounded-xl p-4 border border-gray-100 hover:shadow-sm transition-all duration-200 active:scale-95"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${action.color}`}>
                  <action.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-gray-900">{action.title}</h3>
                  <p className="text-gray-500 text-sm">{action.subtitle}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
