"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Activity } from "lucide-react";
import { AppHeader } from "@/app/dashboard/components/navigation/AppHeader";

export default function GroupTransactionsPage() {
  const { id: group_id } = useParams();
  const router = useRouter();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchGroupTransactions = async () => {
    if (!group_id) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/transactions?groupId=${group_id}`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error("Error fetching group transactions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupTransactions();
  }, [group_id]);

  const handleBack = () => {
    router.back();
  };

  // Group transactions by date
  const groupedTransactions = transactions.reduce(
    (groups: Record<string, any[]>, transaction) => {
      const date = new Date(transaction.date);
      const dateKey = date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(transaction);

      return groups;
    },
    {}
  );

  const sortedGroups = Object.entries(groupedTransactions).sort(
    ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      <AppHeader title="Transactions" onBack={handleBack} />

      <main className="px-4 py-6">
        {isLoading ? (
          <div className="space-y-6 lg:max-w-5xl mx-auto">
            {[...Array(3)].map((_, groupIndex) => (
              <div key={groupIndex} className="space-y-4">
                {/* Date header skeleton */}
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-px bg-gray-300 flex-1"></div>
                  <div className="h-6 bg-gray-200 rounded-full w-24 animate-pulse"></div>
                  <div className="h-px bg-gray-300 flex-1"></div>
                </div>

                {/* Transaction items skeleton */}
                <div className="space-y-3">
                  {[...Array(2 + Math.floor(Math.random() * 3))].map(
                    (_, itemIndex) => (
                      <div key={itemIndex} className="animate-pulse">
                        <div className="flex items-center space-x-4 py-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                          <div className="flex-1">
                            <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                          </div>
                          <div className="h-5 bg-gray-200 rounded w-20"></div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : transactions.length > 0 ? (
          <div className="space-y-6 lg:max-w-5xl mx-auto">
            {sortedGroups.map(([date, dayTransactions]) => (
              <div key={date} className="space-y-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-px bg-gray-300 flex-1"></div>
                  <h4 className="text-sm font-medium text-gray-600 px-3 py-1 bg-gray-100 rounded-full">
                    {date}
                  </h4>
                  <div className="h-px bg-gray-300 flex-1"></div>
                </div>

                {/* Transactions for this date */}
                <div className="space-y-3">
                  {dayTransactions.map((transaction: any, index: number) => (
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
                        <p className="text-sm text-gray-500">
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
                          ${transaction.amount.toFixed(0)} USDC
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No transactions yet
            </h3>
            <p className="text-gray-500">
              Transactions will appear here when bills are added or settled
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
