"use client";

import { AppHeader } from "../components/navigation/AppHeader";
import { BottomNav } from "../components/navigation/BottomNav";
import { GroupsList } from "../components/sections/GroupsList";

export default function MobileAppGroups() {


  const handleMenuClick = () => {
    console.log("Menu clicked");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <AppHeader
        title="PayPals"
        onMenuClick={handleMenuClick}
      />

      {/* Main Content */}
      <main className="pt-4">
        <GroupsList />
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
