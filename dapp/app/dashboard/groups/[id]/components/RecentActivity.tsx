"use client";
import { Activity, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface RecentActivityProps {
  groupId: number;
}

function RecentActivity({ groupId }: RecentActivityProps) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const router = useRouter();

  const fetchGroupTransactions = async () => {
    if (!groupId) return;

    setIsLoadingTransactions(true);
    try {
      const response = await fetch(`/api/transactions?groupId=${groupId}`);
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
  }, [groupId]);
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        {!isLoadingTransactions && transactions && transactions.length > 0 && (
          <button
            onClick={() =>
              router.push(`/dashboard/groups/${groupId}/transactions`)
            }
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
          transactions.slice(0, 3).map((transaction: any, index: number) => (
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
                    {new Date(transaction.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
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
  );
}

export default RecentActivity;
