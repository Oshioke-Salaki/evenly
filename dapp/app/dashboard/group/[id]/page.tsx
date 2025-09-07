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

  const { data: group_bills } = useContractRead(
    BROKE_TOGETHER_CA,
    BROKE_TOGETHER_ABI,
    "get_group_expenses",
    group_id ? [cairo.uint256(Number(group_id))] : undefined
  );

  const [balances, setBalances] = useState<
    Record<string, { mag: bigint; sign: boolean }>
  >({});

  useEffect(() => {
    async function fetchMembers() {
      if (!group_members_addresses || group_members_addresses.length === 0)
        return;

      setIsLoading(true);

      try {
        // Fetch usernames in parallel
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

        setGroupMembersData(memberResults);

        // Fetch balances in parallel (using memberResults directly, not state)
        const balanceResults: Record<string, { mag: bigint; sign: boolean }> =
          {};

        await Promise.all(
          memberResults.map(async (member) => {
            try {
              const balance = await readContractRaw("get_user_balance", [
                member.address,
                cairo.uint256(Number(group_id)),
              ]);
              balanceResults[member.address] = balance as {
                mag: bigint;
                sign: boolean;
              };
            } catch (err) {
              console.error(
                `❌ Failed to fetch balance for ${member.username}:`,
                err
              );
              balanceResults[member.address] = {} as {
                mag: bigint;
                sign: boolean;
              };
            }
          })
        );

        setBalances(balanceResults);
        console.log(balanceResults, "✅ balances");
      } catch (err) {
        console.error("❌ Error in fetchMembers:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMembers();
  }, [group_members_addresses, group_id]);

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!balances || !address) return;
    console.log(balances[address], "user debt");
  }, [balances, address]);

  useEffect(() => {
    async function fetchGroupInfo() {
      console.log("fetching group info");
      setIsLoading(true);

      try {
        console.log(group_id);
        const groupResult: any = await readContractRaw("get_group", [
          cairo.uint256(Number(group_id)),
        ]);

        console.log(groupResult, "group result");
        setGroupData(groupResult);
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGroupInfo();
  }, [group_id]);

  if (!groupData || isLoading) {
    return <GroupDetailsSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100">
      <GroupHeader group={groupData} />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <GroupOverview totalExpenses={groupData.total_expenses} />

        <GroupStats
          totalExpenses={groupData.total_expenses.toLocaleString()}
          userDebtBalance={balances[address]}
          totalMembers={groupMembersData.length}
          totalBills={group_bills?.length}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Bills
            setIsClearBillsModalOpen={setIsClearBillsModalOpen}
            setIsAddBillModalOpen={setIsAddBillModalOpen}
            isOweing={!balances[address]?.sign ? false : true}
            groupBills={group_bills}
          />

          <GroupMembers
            groupMembersData={groupMembersData}
            balances={balances}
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
        balances={balances}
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
        userDebtBalance={balances[address]}
        groupId={Number(group_id)}
      />
    </div>
  );
}
