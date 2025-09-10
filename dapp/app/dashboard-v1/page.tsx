"use client";

import { useState } from "react";
import Header from "./components/Header";
import UserBalance from "./components/UserBalance";
import ActivitiesOverview from "./components/ActivitiesOverview";
import GroupsSection from "@/components/GroupsSection";
import CreateGroupModal from "./components/CreateGroupModal";
import { useProfile } from "@/stores/profileStore";
import { useUserGroups } from "@/hooks/useUserGroups";
import { useRouter } from "next/navigation";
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
  const { user } = useProfile();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  const {
    groupsData,
    refetchUserGroups,
    isFetchingUserGroups,
    isLoadingUserGroups,
  } = useUserGroups(user?.wallet_address);


  const router = useRouter();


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
          totalGroups={groupsData?.length || 0}
        />

        {/* Groups Section */}
        <GroupsSection
          groupsData={groupsData}
          refetchUserGroups={refetchUserGroups}
          isFetchingUserGroups={isFetchingUserGroups}
          isLoadingUserGroups={isLoadingUserGroups}
          isLoading={isLoading}
          error={error}
        />
      </main>

      <CreateGroupModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
