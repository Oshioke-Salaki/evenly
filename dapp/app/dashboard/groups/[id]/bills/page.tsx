"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import {
  BROKE_TOGETHER_CA,
  formatBigIntAsFixed,
  formatI129Balance,
  formatStarknetAddress,
} from "@/lib/utils";
import { cairo, shortString } from "starknet";
import { AppHeader } from "@/app/dashboard/components/navigation/AppHeader";
import { CreditCard, Calendar, Receipt, User } from "lucide-react";
import Link from "next/link";

interface GroupMember {
  username: string;
  address: string;
}

interface BillWithDebts {
  expense_id: any;
  group_id: any;
  payer: string;
  amount: any;
  description: string;
  timestamp: bigint;
  debts: any[];
  payerUsername: string;
}

export default function GroupBillsPage() {
  const { id: group_id } = useParams();
  const router = useRouter();
  const [groupMembersData, setGroupMembersData] = useState<GroupMember[]>([]);
  const [billsWithDebts, setBillsWithDebts] = useState<BillWithDebts[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  // Fetch members
  useEffect(() => {
    async function fetchMembers() {
      if (!group_members_addresses || group_members_addresses.length === 0)
        return;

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
      } catch (error) {
        console.error("Error fetching members:", error);
      }
    }
    fetchMembers();
  }, [group_members_addresses]);

  // Fetch bills with debts
  useEffect(() => {
    async function fetchBillsWithDebts() {
      if (!group_bills || !groupMembersData.length) return;

      setIsLoading(true);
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
                description: bill.description,
                debts: debtsWithUsernames,
              };
            } catch (error) {
              console.error(
                `Error fetching debts for bill ${bill.expense_id}:`,
                error
              );
              return {
                ...bill,
                description: bill.description,
                debts: [],
              };
            }
          })
        );

        const billsWithDebtorUsernames = await Promise.all(
          billsWithDebtsData.map(async (bill: any) => {
            const payerUsername = await readContractRaw(
              "get_username_by_address",
              [formatStarknetAddress(bill.payer)]
            );
            const enhancedDebts = await Promise.all(
              bill.debts.map(async (debt: any) => {
                const username = await readContractRaw(
                  "get_username_by_address",
                  [formatStarknetAddress(debt.debtor)]
                );

                return {
                  ...debt,
                  username: shortString.decodeShortString(username as string), // if you’re decoding
                };
              })
            );

            return {
              ...bill,
              debts: enhancedDebts,
              payerUsername: shortString.decodeShortString(
                payerUsername as string
              ),
            };
          })
        );

        setBillsWithDebts(billsWithDebtorUsernames);
      } catch (error) {
        console.error("Error fetching bills with debts:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBillsWithDebts();
  }, [group_bills, groupMembersData]);

  const handleBack = () => {
    router.back();
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen l mx-auto bg-gray-50 pb-20 lg:pb-0">
      <AppHeader title="Bills" onBack={handleBack} />

      <main className="px-4 py-6 lg:max-w-5xl mx-auto">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-2xl p-4 border border-gray-100">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-xl"></div>
                      <div className="space-y-2">
                        <div className="h-5 bg-gray-200 rounded w-32"></div>
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                      </div>
                    </div>
                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : billsWithDebts.length > 0 ? (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link
                href={`/dashboard/groups/${group_id}/add-bill`}
                className="py-2 px-6 rounded-xl bg-black text-white text-xs lg:text-sm"
              >
                Add bill
              </Link>
            </div>
            {billsWithDebts.map((bill, index) => {
              return (
                <div
                  key={bill.expense_id?.low || index}
                  className="bg-white rounded-2xl p-4 border border-gray-100"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-gray-700" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-gray-900">
                          {bill.description}
                        </h3>
                        <div className="flex items-center space-x-1 lg:space-x-2 text-xs lg:text-sm text-gray-500 mt-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(bill.timestamp)}</span>
                          <span>•</span>
                          <span>
                            Paid by{" "}
                            <span className="capitalize">
                              {bill.payerUsername}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm lg:text-lg font-bold text-gray-900">
                        ${Number(Number(bill.amount) / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Debts Section */}
                  {bill.debts && bill.debts.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="space-y-2">
                        {bill.debts.map((debt: any, debtIndex: number) => (
                          <div
                            key={debtIndex}
                            className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg"
                          >
                            <div className="flex items-center space-x-2">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="text-sm text-gray-700 capitalize">
                                {debt.username || "Unknown"}
                              </span>
                              <span className="text-xs text-gray-400">
                                owes
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-red-500">
                                ${formatBigIntAsFixed(debt.amount)}
                              </span>
                            </div>
                          </div>
                        ))}
                        {bill.debts.length > 3 && (
                          <div className="text-center py-2">
                            <span className="text-xs text-gray-500">
                              +{bill.debts.length - 3} more debts
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Receipt className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No bills yet
            </h3>
            <p className="text-gray-500">
              Bills will appear here when they are added to the group
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
