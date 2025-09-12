"use client";

import { Users, ArrowRight, Plus, RefreshCcw } from "lucide-react";
import { useUserGroups } from "@/hooks/useUserGroups";
import { useProfile } from "@/stores/profileStore";
import { useRouter } from "next/navigation";
import { shortString } from "starknet";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface GroupsListProps {
  onCreateGroup?: () => void;
  all?: boolean;
  showCreate?: boolean;
}

export function GroupsList({
  onCreateGroup,
  all = false,
  showCreate = false,
}: GroupsListProps) {
  const { address } = useProfile();
  const router = useRouter();
  const {
    groupsData,
    refetchUserGroups,
    isFetchingUserGroups,
    isLoadingUserGroups,
  } = useUserGroups(address);

  const formatBalance = (amount: number | bigint) => {
    // Convert BigInt to number if needed
    const numAmount =
      typeof amount === "bigint" ? Number(amount) / 1000000 : amount / 1000000;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(numAmount));
  };

  const handleGroupClick = (groupId: string) => {
    router.push(`/dashboard/groups/${groupId}`);
  };

  const handleViewAll = () => {
    router.push("/dashboard/groups");
  };

  // Skeleton component for loading state
  const GroupSkeleton = () => (
    <div className="flex items-center space-x-4 py-3 animate-pulse">
      <div className="w-12 h-12 bg-gray-200 rounded-2xl"></div>
      <div className="flex-1 min-w-0">
        <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
        <div className="flex items-center space-x-3">
          <div className="h-3 bg-gray-200 rounded w-16"></div>
          <div className="h-3 bg-gray-200 rounded w-12"></div>
        </div>
      </div>
      <div className="w-5 h-5 bg-gray-200 rounded"></div>
    </div>
  );

  return (
    <div className="bg-white mx-4 rounded-3xl p-4 lg:p-6 mb-4">
      <div className="flex items-center justify-end mb-4 lg:mb-6 gap-x-2 lg:gap-x-4 text-xs lg:text-sm">
        {showCreate && (
          <Link
            href="/dashboard/create-group"
            className="py-2 bg-white rounded-lg font-medium text-[#333] border-1 border-[#c4c4c4] px-5"
          >
            Create Group
          </Link>
        )}
        {!all && (
          <>
            <button
              className="border  border-[#d7d7d7] text-black py-2 px-5 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={isFetchingUserGroups || isLoadingUserGroups}
              onClick={() => refetchUserGroups()}
            >
              <RefreshCcw className="lg:w-4 w-3 h-3 lg:h-4" />
              <span>Refresh</span>
            </button>
            <Link
              href="/dashboard/groups"
              className="py-2 bg-black rounded-lg text-white px-5"
            >
              View all groups
            </Link>
          </>
        )}
      </div>

      <div className="space-y-3">
        {isLoadingUserGroups || isFetchingUserGroups ? (
          // Show skeleton loading state
          Array.from({ length: 3 }).map((_, index) => (
            <GroupSkeleton key={index} />
          ))
        ) : groupsData && groupsData.length > 0 ? (
          // Show actual groups data (limit to 3 for mobile view)
          [...groupsData]
            .reverse()
            .slice(0, all ? groupsData.length + 1 : 3)
            .map((group: any, index: number) => {
              // Decode the group name and emoji properly
              const groupName = group.name
                ? shortString.decodeShortString(group.name)
                : "Unnamed Group";
              const groupEmoji = group.emoji
                ? String.fromCodePoint(parseInt(group.emoji, 16))
                : "👥";
              const memberCount = group.total_members || 0;
              const totalExpenses = group.total_expenses || 0;

              return (
                <div
                  key={group.group_id || index}
                  onClick={() => handleGroupClick(group.group_id)}
                  className="flex items-center space-x-4 py-2 lg:py-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer px-3 lg:px-5"
                >
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-gray-50 border border-gray-200">
                    {groupEmoji}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 text-sm lg:text-base truncate capitalize">
                      {groupName}
                    </h4>
                    <div className="flex items-center space-x-3 text-xs lg:text-sm text-gray-500 mt-1">
                      <span className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{memberCount} members</span>
                      </span>
                      <span>${Number(totalExpenses) / 100}</span>
                    </div>
                  </div>

                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
              );
            })
        ) : (
          // Empty state
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2 lg:text-lg">
              No Groups Yet
            </h4>
            <p className="text-sm lg:text-base text-gray-500 mb-4">
              Create your first group to start splitting expenses
            </p>
            <Link
              href="/dashboard/create-group"
              className="text-black text-sm lg:text-base font-medium hover:text-gray-600 transition-colors"
            >
              Create Group
            </Link>
          </div>
        )}
      </div>

      {!all &&
        groupsData.length > 3 &&
        !isFetchingUserGroups &&
        !isLoadingUserGroups && (
          <div className="mt-3 pt-2 border-t border-gray-100">
            <button
              onClick={() => router.push(`/dashboard/groups/`)}
              className="w-full text-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              +{groupsData.length - 3} more groups
            </button>
          </div>
        )}
    </div>
  );
}
