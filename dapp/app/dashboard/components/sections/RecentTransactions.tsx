"use client";

import { Search, CreditCard, Building2, Star } from "lucide-react";
import { useUserGroups } from "@/hooks/useUserGroups";
import { useProfile } from "@/stores/profileStore";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Transaction {
  id: string;
  amount: number | bigint;
  name: string;
  paidBy: string;
  date: string;
  type: "ADD_BILL" | "SETTLE_BILL";
  groupId: string;
  userAddress: string;
}

export function RecentTransactions() {
  const { address } = useProfile();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { groupsData, isLoadingUserGroups } = useUserGroups(address);

  // Fetch recent transactions from all groups
  useEffect(() => {
    const fetchRecentTransactions = async () => {
      if (!groupsData || groupsData.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const allTransactions: Transaction[] = [];

        // Fetch transactions from each group
        for (const group of groupsData) {
          try {
            const groupId = (group as any).group_id;
            const response = await fetch(
              `/api/transactions?groupId=${groupId}`
            );
            if (response.ok) {
              const groupTransactions = await response.json();
              allTransactions.push(...groupTransactions);
            }
          } catch (error) {
            console.error(
              `Error fetching transactions for group ${
                (group as any).group_id
              }:`,
              error
            );
          }
        }

        // Sort by date and take the most recent 4
        const sortedTransactions = allTransactions
          .sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          )
          .slice(0, 4);

        setTransactions(sortedTransactions);
      } catch (error) {
        console.error("Error fetching recent transactions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentTransactions();
  }, [groupsData]);

  const formatAmount = (amount: number | bigint) => {
    // Convert BigInt to number if needed
    const numAmount = typeof amount === "bigint" ? Number(amount) : amount;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(numAmount));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Today";
    if (diffDays === 2) return "Yesterday";
    if (diffDays <= 7) return `${diffDays - 1} days ago`;

    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const getTransactionIcon = (type: string, name: string) => {
    if (type === "ADD_BILL") return "💳";
    if (type === "SETTLE_BILL") return "✅";
    return "💰";
  };

  const getTransactionType = (type: string) => {
    if (type === "ADD_BILL") return "Expense";
    if (type === "SETTLE_BILL") return "Settlement";
    return "Transaction";
  };

  const handleViewAll = () => {
    router.push("/dashboard/transactions");
  };

  // Skeleton component for loading state
  const TransactionSkeleton = () => (
    <div className="flex items-center space-x-4 py-2 animate-pulse">
      <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2 mb-1">
          <div className="h-4 bg-gray-200 rounded w-24"></div>
          <div className="h-3 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="h-3 bg-gray-200 rounded w-12"></div>
      </div>
      <div className="h-4 bg-gray-200 rounded w-16"></div>
    </div>
  );

  return (
    <div className="bg-white mx-4 rounded-3xl p-6 mb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Recent Transactions
        </h3>
        <button
          onClick={handleViewAll}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <Search className="w-4 h-4" />
          <span className="text-sm font-medium">View All</span>
        </button>
      </div>

      {/* Transactions List */}
      <div className="space-y-6">
        {isLoading || isLoadingUserGroups ? (
          // Show skeleton loading state
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index}>
              <div className="h-4 bg-gray-200 rounded w-24 mb-3 animate-pulse"></div>
              <TransactionSkeleton />
            </div>
          ))
        ) : transactions.length > 0 ? (
          // Group transactions by date
          transactions
            .reduce((acc, transaction, index) => {
              const dateKey = formatDate(transaction.date);
              const existingGroup = acc.find((group) => group.date === dateKey);

              if (existingGroup) {
                existingGroup.transactions.push(transaction);
              } else {
                acc.push({
                  date: dateKey,
                  transactions: [transaction],
                });
              }

              return acc;
            }, [] as { date: string; transactions: Transaction[] }[])
            .map((group, groupIndex) => (
              <div key={groupIndex}>
                <h4 className="text-sm font-medium text-gray-500 mb-3">
                  {group.date}
                </h4>
                {group.transactions.map((transaction, index) => (
                  <div
                    key={transaction.id || index}
                    className="flex items-center space-x-4 py-2"
                  >
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-lg">
                        {getTransactionIcon(transaction.type, transaction.name)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900 text-sm truncate">
                          {transaction.name}
                        </h4>
                        <span className="text-gray-400 text-xs">•</span>
                        <span className="text-gray-500 text-xs">
                          {getTransactionType(transaction.type)}
                        </span>
                      </div>
                      <p className="text-gray-500 text-xs">
                        {formatTime(transaction.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold text-sm ${
                          transaction.type === "SETTLE_BILL"
                            ? "text-[#B3DE01]"
                            : "text-gray-900"
                        }`}
                      >
                        {transaction.type === "SETTLE_BILL" ? "+" : ""}
                        {formatAmount(transaction.amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ))
        ) : (
          // Empty state
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">
              No Recent Transactions
            </h4>
            <p className="text-sm text-gray-500">
              Your recent transactions will appear here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
