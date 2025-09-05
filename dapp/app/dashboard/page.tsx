"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "./components/Header";
import UserBalance from "./components/UserBalance";
import ActivitiesOverview from "./components/ActivitiesOverview";
import GroupsGrid from "./components/GroupsGrid";
import CreateGroupModal from "./components/CreateGroupModal";
import { useProfile } from "@/stores/profileStore";
import { RefreshCcw, Plus } from "lucide-react";
import { useUserGroups } from "@/hooks/useUserGroups";
import { hasUsernameSetup } from "@/lib/username-utils";

const mockAnalyticsData = [
  { month: "Jan", spent: 450 },
  { month: "Feb", spent: 320 },
  { month: "Mar", spent: 680 },
  { month: "Apr", spent: 520 },
  { month: "May", spent: 750 },
  { month: "Jun", spent: 890 },
];

const mockActivitiesData = {
  totalSpent: 3610,
  spendingChange: 18.7,
  totalDebt: 245.5,
  totalGroups: 8,
  debtChange: -12.3,
  groupsChange: 14.3,
};

export default function DashboardPage() {
  const router = useRouter();
  const {user} = useProfile();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const {
    groupsData,
    refetchUserGroups,
    isFetchingUserGroups,
    isLoadingUserGroups,
  } = useUserGroups(user?.wallet_address);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

 

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* User Balance Section */}
        <div className="mb-8">
          <UserBalance />
        </div>

        <ActivitiesOverview
          analyticsData={mockAnalyticsData}
          totalSpent={mockActivitiesData.totalSpent}
          spendingChange={mockActivitiesData.spendingChange}
          totalDebt={mockActivitiesData.totalDebt}
          totalGroups={groupsData?.length || 0}
          debtChange={mockActivitiesData.debtChange}
          groupsChange={mockActivitiesData.groupsChange}
        />

        <div className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-black">My Groups</h2>
            <div className="flex items-center space-x-3">
              <button
                className="bg-white border border-black/20 text-black hover:text-black px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
                onClick={() => refetchUserGroups()}
              >
                <RefreshCcw className="w-4 h-4" />
                <span>Refresh Groups</span>
              </button>
              <button
                className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-4 h-4" />
                <span>Create Group</span>
              </button>
            </div>
          </div>

          <GroupsGrid
            groups={groupsData}
            isLoading={isLoading || isFetchingUserGroups || isLoadingUserGroups}
            error={error}
          />
        </div>
      </main>

      <CreateGroupModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
