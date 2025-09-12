"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  Users,
  Activity,
  Wallet,
  ArrowRight,
} from "lucide-react";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { EVENLY_ABI } from "@/abi/evenly_abi";
import {
  EVENLY_CA,
  formatI129Balance,
  formatStarknetAddress,
} from "@/lib/utils";
import { cairo, shortString } from "starknet";
import { useProfile } from "@/stores/profileStore";
import ClearBillsModal from "@/app/dashboard/components/ui/ClearBillsModal";
import RecentBills from "./components/RecentBills";
import RecentActivity from "./components/RecentActivity";
import GroupOverview from "./components/GroupOverview";
import GroupMembers from "./components/GroupMembers";

export default function MobileGroupDetailsPage() {
  const { id: group_id } = useParams();
  const router = useRouter();
  const { address } = useProfile();

  const [groupData, setGroupData] = useState<any>(undefined);
  const [groupMembersData, setGroupMembersData] = useState<
    { username: string; address: string }[]
  >([]);

  const [balances, setBalances] = useState<
    Record<string, { mag: bigint; sign: boolean }>
  >({});

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isClearBillsModalOpen, setIsClearBillsModalOpen] = useState(false);

  const { data: group_members_addresses } = useContractRead(
    EVENLY_CA,
    EVENLY_ABI,
    "get_group_members",
    group_id ? [group_id] : undefined
  );

  const {
    data: group_bills,
    refetch: refetch_bills,
    isFetching: isFetchingGroupBills,
  } = useContractRead(
    EVENLY_CA,
    EVENLY_ABI,
    "get_group_expenses",
    group_id ? [cairo.uint256(Number(group_id))] : undefined
  );

  const fetchGroupInfo = async (showLoading = false) => {
    if (showLoading) {
      setIsRefreshing(true);
    } else if (!groupData) {
      setIsLoading(true);
    }

    try {
      const groupResult: any = await readContractRaw("get_group", [
        cairo.uint256(Number(group_id)),
      ]);
      setGroupData(groupResult);
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    async function fetchMembers() {
      if (!group_members_addresses || group_members_addresses.length === 0)
        return;

      setIsLoading(true);

      try {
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
        const balanceResults: Record<string, { mag: bigint; sign: boolean }> =
          {};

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
              balanceResults[member.address] = {} as {
                mag: bigint;
                sign: boolean;
              };
            }
          })
        );

        setBalances(balanceResults);
      } catch (err) {
        console.error("❌ Error in fetchMembers:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMembers();
  }, [group_members_addresses, group_id]);

  useEffect(() => {
    if (group_id) {
      fetchGroupInfo();
    }
  }, [group_id]);

  const handleBack = () => {
    router.back();
  };

  if (!groupData && isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header Skeleton */}
        <div className="sticky top-0 z-50 bg-white border-b border-gray-100 px-4 py-3">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-gray-200 rounded-lg animate-pulse"></div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-200 rounded-xl animate-pulse"></div>
              <div>
                <div className="w-32 h-5 bg-gray-200 rounded animate-pulse mb-1"></div>
                <div className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Skeleton */}
        <main className="px-4 py-6 space-y-6">
          <div className="bg-gray-200 rounded-3xl p-6 h-32 animate-pulse"></div>
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 h-20 animate-pulse"
              ></div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (!groupData) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Group not found
            </h2>
            <p className="text-gray-600">
              The group you're looking for doesn't exist or you don't have
              access to it.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const userDebtBalance = balances[address];
  const totalMembers = groupMembersData.length;
  const totalBills = group_bills?.length || 0;

  return (
    <div className="min-h-screen  bg-gray-50 pb-20 lg:pb-0 ">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-100 w-full  py-3">
        <div className="flex items-center lg:px-8 space-x-3">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>

          <div className="flex items-center space-x-1.5">
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
              {groupData.emoji
                ? String.fromCodePoint(parseInt(groupData.emoji, 16))
                : "👥"}
            </div>
            <div>
              <h1 className="text-base font-medium text-gray-900 capitalize">
                {shortString.decodeShortString(groupData.name)}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <main className="px-4 py-6 space-y-6 lg:max-w-5xl mx-auto">
        <GroupOverview groupId={Number(group_id)} groupData={groupData} />

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Your Debt</p>
                <p
                  className={`text-xs lg:text-sm font-bold ${
                    userDebtBalance?.sign && Number(userDebtBalance?.mag) !== 0
                      ? "text-red-600"
                      : "text-gray-900"
                  }`}
                >
                  {Number(userDebtBalance?.mag) === 0
                    ? "All cleared"
                    : !userDebtBalance?.sign
                    ? "You're owed $"
                    : "You owe $"}
                  {userDebtBalance && Number(userDebtBalance?.mag) !== 0
                    ? formatI129Balance(userDebtBalance)
                    : ""}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => router.push(`/dashboard/groups/${group_id}/members`)}
            className="bg-white rounded-2xl p-4 border border-gray-100 hover:shadow-sm transition-all duration-200 active:scale-95 text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Members</p>
                <p className="text-xs lg:text-sm font-bold text-gray-900">
                  {totalMembers}
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => router.push(`/dashboard/groups/${group_id}/bills`)}
            className="bg-white rounded-2xl p-4 border border-gray-100 hover:shadow-sm transition-all duration-200 active:scale-95 text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <Activity className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Active Bills</p>
                <p className="text-xs lg:text-sm font-bold text-gray-900">
                  {totalBills}
                </p>
              </div>
            </div>
          </button>
        </div>

        <GroupMembers group_id={Number(group_id)} />

        <RecentBills
          group_bills={group_bills}
          groupId={Number(group_id)}
          setIsClearBillsModalOpen={setIsClearBillsModalOpen}
          userDebtBalance={userDebtBalance}
          refetchBills={refetch_bills}
          isFetchingGroupBills={isFetchingGroupBills}
        />

        <RecentActivity groupId={Number(group_id)} />
      </main>

      {/* Clear Bills Modal */}
      <ClearBillsModal
        isClearBillsModalOpen={isClearBillsModalOpen}
        setIsClearBillsModalOpen={setIsClearBillsModalOpen}
        userDebtBalance={userDebtBalance}
        groupId={Number(group_id)}
      />
    </div>
  );
}
