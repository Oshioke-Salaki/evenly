"use client";

import { useState } from "react";
import { AppHeader } from "../components/navigation/AppHeader";
import { BalanceCard } from "../components/sections/BalanceCard";
import { QuickActions } from "../components/sections/QuickActions";
import { RecentTransactions } from "../components/sections/RecentTransactions";
import { GroupsList } from "../components/sections/GroupsList";
import { CreateGroupBottomSheet } from "../components/sections/CreateGroupBottomSheet";
import { useRouter } from "next/navigation";

export default function MobileAppHome() {
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const router = useRouter();

  const handleNotificationClick = () => {
    console.log("Notifications clicked");
  };

  const handleMenuClick = () => {
    console.log("Menu clicked");
  };

  const handleCreateGroup = (groupData: any) => {
    console.log("Creating group:", groupData);
    // Here you would typically call an API to create the group
  };

  return (
    <>
      {/* Header - Full width, not constrained */}
      <AppHeader onMenuClick={handleMenuClick} title="Overview" />

      {/* Main Content - Constrained on desktop */}
      <div className="min-h-screen lg:max-w-5xl mx-auto bg-gray-50 pb-20 lg:py-10">
        <main className="space-y-0">
          {/* Balance Card */}
          <BalanceCard
            onCreateGroup={() => router.push("/mobile-app/create-group")}
          />

          <QuickActions />

          {/* Recent Transactions */}
          {/* <RecentTransactions /> */}

          <GroupsList onCreateGroup={() => setShowCreateGroup(true)} />
        </main>

        {/* Create Group Bottom Sheet */}
        <CreateGroupBottomSheet
          open={showCreateGroup}
          onOpenChange={setShowCreateGroup}
          onCreateGroup={handleCreateGroup}
        />
      </div>
    </>
  );
}
