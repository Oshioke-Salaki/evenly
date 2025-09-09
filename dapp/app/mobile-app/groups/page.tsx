"use client";

import { AppHeader } from "../components/navigation/AppHeader";
import { GroupsList } from "../components/sections/GroupsList";

export default function MobileAppGroups() {


  const handleMenuClick = () => {
    console.log("Menu clicked");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      {/* Header */}
      <AppHeader
        title="My Groups"
        onMenuClick={handleMenuClick}
      />

      {/* Main Content */}
      <main className="pt-4 lg:max-w-5xl mx-auto">
        <GroupsList />
      </main>
    </div>
  );
}
