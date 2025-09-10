"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  Plus,
  Users,
  CreditCard,
  Activity,
  PieChart,
  Wallet,
  Calendar,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import {
  BROKE_TOGETHER_CA,
  formatI129Balance,
  calculateGroupSettledPercentage,
  formatEpochTimeLong,
  formatStarknetAddress,
  formatBalance,
} from "@/lib/utils";
import { cairo, shortString } from "starknet";
import { useProfile } from "@/stores/profileStore";
import ClearBillsModal from "@/app/dashboard-v1/components/ClearBillsModal";

export default function MobileGroupDetailsPage() {
  const { id: group_id } = useParams();
  const router = useRouter();
  const { address } = useProfile();

  const [groupData, setGroupData] = useState<any>(undefined);
  const [groupMembersData, setGroupMembersData] = useState<
    { username: string; address: string }[]
  >([]);

  const [billsWithDebts, setBillsWithDebts] = useState<any[]>([]);
  const [balances, setBalances] = useState<
    Record<string, { mag: bigint; sign: boolean }>
  >({});
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isClearBillsModalOpen, setIsClearBillsModalOpen] = useState(false);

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

  useEffect(() => {
    console.log(group_bills, "group bills");
  }, [group_bills]);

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

  // Fetch debts for all bills
  const fetchBillsWithDebts = async () => {
    if (!group_bills || !groupMembersData.length) return;

    try {
      const billsWithDebtsData = await Promise.all(
        group_bills.map(async (bill: any) => {
          try {
            const debtsResult = await readContractRaw("get_expense_debts", [
              cairo.uint256(Number(bill.expense_id)),
            ]);

            const debtsWithUsernames = Array.isArray(debtsResult)
              ? debtsResult.map((debt: any) => ({
                  ...debt,
                  username:
                    groupMembersData.find((m) => m.address === debt.debtor)
                      ?.username || debt.debtor,
                }))
              : [];

            return {
              ...bill,
              debts: debtsWithUsernames,
            };
          } catch (error) {
            console.error(
              `Error fetching debts for bill ${bill.expense_id}:`,
              error
            );
            return {
              ...bill,
              debts: [],
            };
          }
        })
      );

      setBillsWithDebts(billsWithDebtsData);
    } catch (error) {
      console.error("Error fetching bills with debts:", error);
    }
  };

  useEffect(() => {
    fetchBillsWithDebts();
  }, [group_bills, groupMembersData]);

  const fetchGroupTransactions = async () => {
    if (!group_id) return;

    setIsLoadingTransactions(true);
    try {
      const response = await fetch(`/api/transactions?groupId=${group_id}`);
      if (response.ok) {
        const data = await response.json();
        console.log(data, "txnss");
        setTransactions(data);
      }
    } catch (error) {
      console.error("Error fetching group transactions:", error);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  useEffect(() => {
    fetchGroupTransactions();
  }, [group_id]);

  const handleBack = () => {
    router.back();
  };

  const handleRefresh = () => {
    fetchGroupInfo(true);
  };

  const handleAddBill = () => {
    router.push(`/dashboard/groups/${group_id}/add-bill`);
  };

  const handleViewMembers = () => {
    router.push(`/dashboard/groups/${group_id}/members`);
  };

  const handleViewBills = () => {
    router.push(`/dashboard/groups/${group_id}/bills`);
  };

  const handleViewTransactions = () => {
    router.push(`/dashboard/groups/${group_id}/transactions`);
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

  const groupName = shortString.decodeShortString(groupData.name);

  const userDebtBalance = balances[address];
  const totalMembers = groupMembersData.length;
  const totalBills = group_bills?.length || 0;

  return (
    <div className="min-h-screen  bg-gray-50 pb-20 lg:pb-0 ">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-100 w-full  py-3">
        <div className="flex items-center justify-between lg:px-8">
          <div className="flex items-center space-x-4">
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
                <h1 className="text-lg font-semibold text-gray-900 capitalize">
                  {shortString.decodeShortString(groupData.name)}
                </h1>
              </div>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 hover:bg-gray-50 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-5 h-5 text-gray-600 ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
          </button>
        </div>
      </div>

      <main className="px-4 py-6 space-y-6 lg:max-w-5xl mx-auto">
        <div className="bg-gradient-to-br from-gray-800 to-black rounded-3xl p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gray-300 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gray-300 rounded-full blur-2xl"></div>
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base lg:text-2xl font-bold mb-1 lg:mb-2">
                  Group Overview
                </h2>
                <p className="text-gray-300 text-xs lg:text-base">
                  Track expenses and settle debts
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg lg:text-3xl font-bold">
                  ${Number(groupData.total_expenses) / 100}
                </div>
                <div className="text-gray-400 text-sm">Total Spending</div>
              </div>
            </div>

            <button
              onClick={handleAddBill}
              className="w-full lg:w-fit px-8 bg-[#B3DE01]  text-black py-2 lg:py-3 rounded-xl font-semibold text-sm lg:text-base transition-colors duration-200 hover:bg-[#A3CE01] flex items-center justify-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Bill</span>
            </button>
          </div>
        </div>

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
            onClick={handleViewMembers}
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
            onClick={handleViewBills}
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

          {/* <div className="bg-white rounded-2xl p-4 border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <PieChart className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Settled</p>
                <p className="text-sm font-bold text-gray-900">
                  {calculateGroupSettledPercentage(
                    Number(groupData.total_expenses),
                    totalMembers,
                    userDebtBalance
                  )}
                  %
                </p>
              </div>
            </div>
          </div> */}
        </div>

        {/* Settle All Bills Button */}
        {userDebtBalance?.sign && Number(userDebtBalance?.mag) !== 0 && (
          <div className="flex justify-end mx-4 mb-6">
            <button
              onClick={() => setIsClearBillsModalOpen(true)}
              className="w-fit bg-transparent text-black py-3 px-4 border-[0.08px] rounded-2xl text-sm font-semibold flex items-center space-x-2 hover:bg-[#A3DE01] hover:border-[#A3DE01] transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Settle All Bills</span>
            </button>
          </div>
        )}

        {group_bills && group_bills.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Bills
              </h3>
              <button
                onClick={handleViewBills}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <span className="text-sm font-medium">View All</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {group_bills.slice(0, 3).map((bill: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={handleViewBills}
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-gray-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 text-sm truncate">
                      {bill.description}
                    </h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatEpochTimeLong(bill.timestamp)}</span>
                    </div>
                    <div className="text-xs">
                      Paid by {formatStarknetAddress(bill.payer).slice(0, 5)}...
                      {formatStarknetAddress(bill.payer).slice(-4)}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">
                      {formatBalance(bill.amount)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {/* by {shortString.decodeShortString(bill.payer) || "Unknown"} */}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {group_bills.length > 3 && (
              <div className="mt-4 pt-3 border-t border-gray-100">
                <button
                  onClick={handleViewBills}
                  className="w-full text-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  +{group_bills.length - 3} more bills
                </button>
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Activity
            </h3>
            {!isLoadingTransactions &&
              transactions &&
              transactions.length > 0 && (
                <button
                  onClick={handleViewTransactions}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  <span className="text-sm font-medium">View All</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
          </div>

          <div className="space-y-3">
            {isLoadingTransactions ? (
              <div className="space-y-3">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center space-x-4 py-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                      <div className="h-5 bg-gray-200 rounded w-20"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : transactions && transactions.length > 0 ? (
              transactions
                .slice(0, 3)
                .map((transaction: any, index: number) => (
                  <div
                    key={transaction.id || index}
                    className="flex items-center space-x-4 py-3"
                  >
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-black text-lg">
                        {transaction.type === "ADD_BILL" ? "+" : "↑"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold text-gray-900">
                        {transaction.name}
                      </p>
                      <p className="text-sm text-gray-500 capitalize">
                        <span>
                          {transaction.type === "ADD_BILL"
                            ? "Bill added "
                            : "Debt paid "}
                          by {transaction.paidBy} ·{" "}
                        </span>
                        <span>
                          {new Date(transaction.date).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-semibold text-gray-900">
                        ${Number(transaction.amount / 100).toFixed(2)} USDC
                      </p>
                    </div>
                  </div>
                ))
            ) : (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Activity className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">No recent activity</p>
              </div>
            )}
          </div>
        </div>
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
