"use client";

import { useEffect, useState } from "react";
import { Users, Plus, UserPlus, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import ClearBillsModal from "../../components/ClearBillsModal";
import AddBillModal from "../../components/AddBillModal";
import AllFriendsModal from "../../components/AllFriendsModal";
import AddFriendModal from "../../components/AddFriendModal";
import BillCard from "../../components/BillCard";
import FriendCard from "../../components/FriendCard";
import GroupSummary from "../../components/GroupSummary";
import GroupHeader from "../../components/GroupHeader";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { useParams, useSearchParams } from "next/navigation";
import { formatStarknetAddress } from "@/lib/utils";
import { shortString } from "starknet";

// Mock data for the group
const mockGroup = {
  id: "1",
  name: "Weekend Trip",
  emoji: "🏖️",
  members: 4,
  totalOwed: 1250.75,
  yourBalance: -125.5,
  isSettled: false,
  friends: [
    {
      id: "1",
      username: "alice_crypto",
      walletAddress: "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
      avatar: "👩",
    },
    {
      id: "2",
      username: "bob_traveler",
      walletAddress: "0x8f2e4a1b9c7d3e5f6a8b2c4d6e8f0a2b4c6d8e",
      avatar: "👨",
    },
    {
      id: "3",
      username: "charlie_explorer",
      walletAddress: "0x3a5b7c9d1e2f4a6b8c0d2e4f6a8b0c2d4e6f8a",
      avatar: "🧑",
    },
  ],
  bills: [
    {
      id: "1",
      name: "Hotel Booking",
      totalAmount: 800.0,
      paidBy: "alice_crypto",
      debts: [
        { userId: "2", username: "bob_traveler", amount: 200.0 },
        { userId: "3", username: "charlie_explorer", amount: 200.0 },
        { userId: "4", username: "you", amount: 200.0 },
      ],
    },
    {
      id: "2",
      name: "Dinner at Restaurant",
      totalAmount: 150.75,
      paidBy: "bob_traveler",
      debts: [
        { userId: "1", username: "alice_crypto", amount: 50.25 },
        { userId: "3", username: "charlie_explorer", amount: 50.25 },
        { userId: "4", username: "you", amount: 50.25 },
      ],
    },
    {
      id: "3",
      name: "Gas for Road Trip",
      totalAmount: 300.0,
      paidBy: "charlie_explorer",
      debts: [
        { userId: "1", username: "alice_crypto", amount: 100.0 },
        { userId: "2", username: "bob_traveler", amount: 100.0 },
        { userId: "4", username: "you", amount: 100.0 },
      ],
    },
  ],
};

export default function GroupDetailsPage() {
  const { id: group_id } = useParams();
  // Modals
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [isClearBillsModalOpen, setIsClearBillsModalOpen] = useState(false);
  const [isViewFriendsModalOpen, setIsViewFriendsModalOpen] = useState(false);
  const [isAddBillModalOpen, setIsAddBillModalOpen] = useState(false);

  //
  const [groupData, setGroupData] = useState<any>(undefined);
  const [groupMembersData, setGroupMembersData] = useState<
    { username: string; address: string }[]
  >([]);
  // Contract reads
  const { data: group_members_addresses } = useContractRead(
    BROKE_TOGETHER_ABI,
    "get_group_members",
    group_id ? [group_id] : undefined
  );

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function fetchGroupInfo() {
      if (!group_id) return;

      setIsLoading(true);

      try {
        console.log(group_id);
        const groupResult: any = await readContractRaw("get_group", [group_id]);

        console.log(groupResult);
        setGroupData(groupResult);
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGroupInfo();
  }, [group_id]);

  useEffect(() => {
    async function fetchMembers() {
      if (!group_members_addresses || !group_members_addresses.length) return;

      setIsLoading(true);
      try {
        console.log(group_members_addresses);
        const memberResults = await Promise.all(
          group_members_addresses.map(async (address: string) => {
            const username = await readContractRaw("get_username_by_address", [
              address,
            ]);
            return {
              username: shortString.decodeShortString(username as string),
              address: formatStarknetAddress(address),
            };
          })
        );

        console.log(memberResults);
        setGroupMembersData(memberResults);
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMembers();
  }, [group_members_addresses]);

  if (!groupData) return;

  return (
    <div className="min-h-screen bg-background">
      <GroupHeader group={groupData} />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <GroupSummary group={groupData} />
        {/* Friends Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-black">Friends</h2>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => setIsViewFriendsModalOpen(true)}
                className="flex items-center space-x-2"
              >
                <Users className="w-4 h-4" />
                <span>View All ({groupMembersData.length})</span>
              </Button>
              <Button
                onClick={() => setIsAddFriendModalOpen(true)}
                className="flex items-center space-x-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Friend</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* {groupMembersData.slice(0, 3).map((friend, i) => ( */}
            {groupMembersData.slice(0, 3).map((friend, i) => (
              <FriendCard friend={friend} key={i} />
            ))}
          </div>
        </div>

        {/* Bills Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-black">Bills</h2>
            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setIsAddBillModalOpen(true)}
                className="flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Bill</span>
              </Button>
              <Button
                onClick={() => setIsClearBillsModalOpen(true)}
                variant="destructive"
                className="flex items-center space-x-2"
              >
                <Receipt className="w-4 h-4" />
                <span>Clear All Bills</span>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {mockGroup.bills.map((bill, i) => (
              <BillCard bill={bill} key={i} />
            ))}
          </div>
        </div>
      </main>

      {/* Add Friend Modal */}
      <AddFriendModal
        groupId={group_id as string}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
        isAddFriendModalOpen={isAddFriendModalOpen}
        setIsAddFriendModalOpen={setIsAddFriendModalOpen}
      />

      {/* View All Friends Modal */}
      <AllFriendsModal
        isViewFriendsModalOpen={isViewFriendsModalOpen}
        setIsViewFriendsModalOpen={setIsViewFriendsModalOpen}
        friends={groupMembersData}
        groupName={groupData.name}
      />

      {/* Add Bill Modal */}
      <AddBillModal
        isAddBillModalOpen={isAddBillModalOpen}
        setIsAddBillModalOpen={setIsAddBillModalOpen}
        friends={groupMembersData}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />

      <ClearBillsModal
        isClearBillsModalOpen={isClearBillsModalOpen}
        setIsClearBillsModalOpen={setIsClearBillsModalOpen}
        bills={mockGroup.bills}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />
    </div>
  );
}
