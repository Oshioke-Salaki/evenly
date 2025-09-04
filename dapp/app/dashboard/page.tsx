"use client";

import { useEffect, useState } from "react";
import Header from "./components/Header";
import UserBalance from "./components/UserBalance";
import ActivitiesOverview from "./components/ActivitiesOverview";
import GroupsGrid from "./components/GroupsGrid";
import CreateGroupModal from "./components/CreateGroupModal";
import FABCreateGroup from "./components/FABCreateGroup";
import useCavos from "@/hooks/useCavos";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

const mockUser = {
  balance: 1250.75,
  address: "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
  username: "alice_crypto",
};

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

const mockGroups = [
  {
    id: "1",
    name: "Weekend Trip",
    emoji: "🏖️",
    members: 4,
    yourBalance: -45.5,
    totalOwed: 182.0,
    isSettled: false,
    lastActivity: "2 hours ago",
  },
  {
    id: "2",
    name: "Dinner Club",
    emoji: "🍕",
    members: 6,
    yourBalance: 12.25,
    totalOwed: 0,
    isSettled: true,
    lastActivity: "1 day ago",
  },
  {
    id: "3",
    name: "Gaming Night",
    emoji: "🎮",
    members: 3,
    yourBalance: -8.0,
    totalOwed: 24.0,
    isSettled: false,
    lastActivity: "3 days ago",
  },
  {
    id: "4",
    name: "Coffee Runs",
    emoji: "☕",
    members: 5,
    yourBalance: 0,
    totalOwed: 0,
    isSettled: true,
    lastActivity: "1 week ago",
  },
];

export default function DashboardPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [groups, setGroups] = useState(mockGroups);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/");
    }
  }, [user]);

  const handleCreateGroup = (groupData: {
    name: string;
    emoji: string;
    members: string[];
  }) => {
    // Mock group creation
    const newGroup = {
      id: Date.now().toString(),
      name: groupData.name,
      emoji: groupData.emoji,
      members: groupData.members.length + 1, // +1 for creator
      yourBalance: 0,
      totalOwed: 0,
      isSettled: true,
      lastActivity: "Just now",
    };

    setGroups((prev) => [newGroup, ...prev]);
    setIsCreateModalOpen(false);
  };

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
          totalGroups={mockActivitiesData.totalGroups}
          debtChange={mockActivitiesData.debtChange}
          groupsChange={mockActivitiesData.groupsChange}
        />

        {/* Groups Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-black">Your Groups</h2>
            <div className="flex items-center space-x-2 text-black/60">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-sm">All systems operational</span>
            </div>
          </div>

          <GroupsGrid groups={groups} isLoading={isLoading} error={error} />
        </div>
      </main>

      {/* Floating Action Button */}
      <FABCreateGroup onClick={() => setIsCreateModalOpen(true)} />

      {/* Create Group Modal */}
      <CreateGroupModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateGroup}
      />
    </div>
  );
}
