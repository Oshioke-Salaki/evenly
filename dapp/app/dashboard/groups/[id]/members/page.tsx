"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import {
  BROKE_TOGETHER_CA,
  formatI129Balance,
  formatStarknetAddress,
} from "@/lib/utils";
import { cairo, shortString } from "starknet";
import { useProfile } from "@/stores/profileStore";
import { AppHeader } from "@/app/dashboard/components/navigation/AppHeader";
import { Users, User, UserPlus } from "lucide-react";
import AddFriendModal from "@/app/dashboard-v1/components/AddFriendModal";

interface GroupMember {
  username: string;
  address: string;
  balance?: { mag: bigint; sign: boolean };
}

export default function GroupMembersPage() {
  const { id: group_id } = useParams();
  const router = useRouter();
  const { address } = useProfile();
  const [groupMembersData, setGroupMembersData] = useState<GroupMember[]>([]);
  const [balances, setBalances] = useState<
    Record<string, { mag: bigint; sign: boolean }>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [previousModalState, setPreviousModalState] = useState(false);

  // Contract reads
  const { data: group_members_addresses } = useContractRead(
    BROKE_TOGETHER_CA,
    BROKE_TOGETHER_ABI,
    "get_group_members",
    group_id ? [group_id] : undefined
  );

  // Fetch members and their balances
  const fetchMembers = async () => {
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

      // Fetch balances in parallel
      const balanceResults: Record<string, { mag: bigint; sign: boolean }> = {};

      await Promise.all(
        memberResults.map(async (member: any) => {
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
            balanceResults[member.address] = { mag: BigInt(0), sign: false };
          }
        })
      );

      setBalances(balanceResults);
    } catch (err) {
      console.error("❌ Error in fetchMembers:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [group_members_addresses, group_id]);

  // Refresh members when modal closes (member was added)
  useEffect(() => {
    if (previousModalState && !isAddFriendModalOpen && !isAddingMember) {
      // Modal was open and is now closed, and not currently adding
      // This means a member was likely added successfully
      fetchMembers();
    }
    setPreviousModalState(isAddFriendModalOpen);
  }, [isAddFriendModalOpen, isAddingMember, previousModalState]);

  const handleBack = () => {
    router.back();
  };

  const handleMemberAdded = () => {
    // Refresh the members list after adding a new member
    fetchMembers();
  };

  const formatBalance = (
    balance: { mag: bigint; sign: boolean } | undefined
  ) => {
    if (!balance) return "$0.00";
    const amount = Number(balance.mag) / 1e6; // Assuming 6 decimal places
    const sign = balance.sign ? 1 : -1;
    return `$${(amount * sign).toFixed(2)}`;
  };

  const getBalanceColor = (
    balance: { mag: bigint; sign: boolean } | undefined
  ) => {
    if (!balance) return "text-gray-500";
    const amount = Number(balance.mag) / 1e6;
    const sign = balance.sign ? 1 : -1;
    const value = amount * sign;

    if (value > 0) return "text-green-600";
    if (value < 0) return "text-red-600";
    return "text-gray-500";
  };

  const formatAddress = (address: string) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      <AppHeader title="Members" onBack={handleBack} showBack={true} />

      <div className="min-h-screen lg:max-w-5xl mx-auto bg-gray-50 pb-20 lg:py-10">
        <main className="space-y-0">
          {/* Add Member Button */}
          <div className="flex justify-end mb-6">
            <button
              onClick={() => setIsAddFriendModalOpen(true)}
              className="w-fit bg-black text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:bg-gray-800 transition-colors text-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Member</span>
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-white rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-5 bg-gray-200 rounded w-1/3 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                      <div className="h-5 bg-gray-200 rounded w-20"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : groupMembersData.length > 0 ? (
            <div className="space-y-3">
              {groupMembersData.map((member, index) => (
                <div
                  key={member.address}
                  className="bg-white rounded-2xl p-4 border border-gray-100"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 truncate capitalize">
                        {member.username}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {formatAddress(member.address)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-base font-semibold ${getBalanceColor(
                          balances[member.address]
                        )}`}
                      >
                        ${formatI129Balance(balances[member.address])}
                      </p>
                      <p className="text-xs text-gray-500">
                        {!balances[member.address]?.sign ? "Is Owed" : "Owes"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No members found
              </h3>
              <p className="text-gray-500">
                This group doesn't have any members yet
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Add Member Modal */}
      <AddFriendModal
        groupId={group_id as string}
        isAddFriendModalOpen={isAddFriendModalOpen}
        setIsAddFriendModalOpen={setIsAddFriendModalOpen}
        isLoading={isAddingMember}
        setIsLoading={setIsAddingMember}
      />
    </div>
  );
}
