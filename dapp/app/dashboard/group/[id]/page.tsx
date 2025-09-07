"use client";

import { useEffect, useState } from "react";
import ClearBillsModal from "../../components/ClearBillsModal";
import AddBillModal from "../../components/AddBillModal";
import AllFriendsModal from "../../components/AllFriendsModal";
import AddFriendModal from "../../components/AddFriendModal";
import GroupHeader from "../../components/GroupHeader";
import GroupDetailsSkeleton from "../../components/GroupDetailsSkeleton";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { useParams, useSearchParams } from "next/navigation";
import { BROKE_TOGETHER_CA, formatStarknetAddress } from "@/lib/utils";
import { cairo, shortString } from "starknet";
import { useProfile } from "@/stores/profileStore";
import GroupOverview from "./components/GroupOverview";
import GroupStats from "./components/GroupStats";
import GroupMembers from "./components/GroupMembers";
import Bills from "./components/Bills";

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
  const { address } = useProfile();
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
    BROKE_TOGETHER_CA,
    BROKE_TOGETHER_ABI,
    "get_group_members",
    group_id ? [group_id] : undefined
  );
  const { data: user_debt_balance } = useContractRead(
    BROKE_TOGETHER_CA,
    BROKE_TOGETHER_ABI,
    "get_user_balance",
    group_id && address ? [address, cairo.uint256(Number(group_id))] : undefined
  );
  const { data: group_bills } = useContractRead(
    BROKE_TOGETHER_CA,
    BROKE_TOGETHER_ABI,
    "get_group_expenses",
    group_id ? [cairo.uint256(Number(group_id))] : undefined
  );

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // console.log(group_bills, "group bills");
    console.log(user_debt_balance, "user debt");
  }, [user_debt_balance]);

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

  if (!groupData || isLoading) {
    return <GroupDetailsSkeleton />;
  }

  const settledPercentage = 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100">
      <GroupHeader group={groupData} />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <GroupOverview
          totalExpenses={groupData.total_expenses.toLocaleString()}
        />

        <GroupStats
          totalExpenses={groupData.total_expenses.toLocaleString()}
          userDebtBalance={user_debt_balance}
          totalMembers={groupMembersData.length}
          totalBills={group_bills?.length}
          settledPercentage={settledPercentage}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Bills
            setIsClearBillsModalOpen={setIsClearBillsModalOpen}
            setIsAddBillModalOpen={setIsAddBillModalOpen}
            groupBills={group_bills}
          />

          <GroupMembers
            groupMembersData={groupMembersData}
            setIsAddFriendModalOpen={setIsAddFriendModalOpen}
            setIsViewFriendsModalOpen={setIsViewFriendsModalOpen}
          />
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
        groupName={shortString.decodeShortString(groupData.name)}
      />

      {/* Add Bill Modal */}
      <AddBillModal
        groupId={Number(group_id)}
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
