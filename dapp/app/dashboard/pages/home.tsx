"use client";

import { AppHeader } from "../components/navigation/AppHeader";
import { BalanceCard } from "../components/sections/BalanceCard";
import { QuickActions } from "../components/sections/QuickActions";
import { GroupsList } from "../components/sections/GroupsList";
import { useRouter } from "next/navigation";

export default function MobileAppHome() {
  const router = useRouter();

  return (
    <>
      {/* Header - Full width, not constrained */}
      <AppHeader title="Overview" />

      {/* Main Content - Constrained on desktop */}
      <div className="min-h-screen lg:max-w-5xl mx-auto bg-gray-50 pt-10 pb-20 lg:py-10">
        <main className="space-y-0">
          {/* Balance Card */}
          <BalanceCard
            onCreateGroup={() => router.push("/dashboard/create-group")}
          />

          <QuickActions />

          {/* Recent Transactions */}
          {/* <RecentTransactions /> */}

          <GroupsList />
        </main>

        {/* Create Group Bottom Sheet */}
        {/* <CreateGroupBottomSheet
          open={showCreateGroup}
          onOpenChange={setShowCreateGroup}
          onCreateGroup={handleCreateGroup}
        /> */}
      </div>
    </>
  );
}
