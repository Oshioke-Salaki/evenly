"use client";

import { useEffect, useState } from "react";
import Header from "./components/Header";
import UserBalance from "./components/UserBalance";
import ActivitiesOverview from "./components/ActivitiesOverview";
import GroupsGrid from "./components/GroupsGrid";
import CreateGroupModal from "./components/CreateGroupModal";
import FABCreateGroup from "./components/FABCreateGroup";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { RefreshCcw } from "lucide-react";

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
  const { user } = useAuth();
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [groupsData, setGroupsData] = useState<unknown[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    data: userGroups,
    refetch: refetchUserGroups,
    isLoading: isLoadingUserGroups,
    isFetching: isFetchingUserGroups,
    isError,
    error: readError,
  } = useContractRead(BROKE_TOGETHER_ABI, "get_user_groups", [
    user?.wallet_address,
  ]);

  useEffect(() => {
    if (!user) {
      router.push("/");
    }
  }, [user]);

  useEffect(() => {
    async function fetchGroups() {
      if (!userGroups || userGroups.length === 0) return;
      setIsLoading(true);
      try {
        const groupResults = await Promise.all(
          userGroups.map((groupId: number) =>
            readContractRaw("get_group", [groupId])
          )
        );
        console.log(groupResults);
        setGroupsData(groupResults);
      } catch (err) {
        console.error("Error fetching groups:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGroups();
  }, [userGroups]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* User Balance Section */}
        <div className="mb-8">
          <UserBalance />
        </div>

        {/* Activities Overview Section */}
        <ActivitiesOverview
          analyticsData={mockAnalyticsData}
          totalSpent={mockActivitiesData.totalSpent}
          spendingChange={mockActivitiesData.spendingChange}
          totalDebt={mockActivitiesData.totalDebt}
          totalGroups={userGroups?.length || 0}
          debtChange={mockActivitiesData.debtChange}
          groupsChange={mockActivitiesData.groupsChange}
        />

        {/* Groups Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-black">Your Groups</h2>
            <button
              className="bg-white  border border-black/20 text-black hover:text-red-500 px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
              onClick={() => refetchUserGroups()}
            >
              <RefreshCcw className="w-4 h-4" />
              <span>Refresh Groups</span>
            </button>
          </div>

          <GroupsGrid
            groups={groupsData}
            isLoading={isLoading || isFetchingUserGroups || isLoadingUserGroups}
            error={error}
          />
        </div>
      </main>

      {/* Floating Action Button */}
      <FABCreateGroup onClick={() => setIsCreateModalOpen(true)} />

      <CreateGroupModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
