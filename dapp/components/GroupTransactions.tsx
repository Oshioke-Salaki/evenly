"use client";

import { useState, useMemo } from "react";
import { useTransactionHistory } from "@/hooks/useTransactionHistory";
import { Receipt, CreditCard, Wallet } from "lucide-react";

interface GroupTransactionsProps {
  groupId: string;
}

export default function GroupTransactions({ groupId }: GroupTransactionsProps) {
  const [showAll, setShowAll] = useState(false);

  const { isLoading, error } = useTransactionHistory();

  // Mock transactions data for now - replace with actual data fetching
  const transactions: any[] = [];

  // Group transactions by date
  const groupedTransactions = useMemo(() => {
    const groups: { [key: string]: any[] } = {};

    transactions.forEach((transaction) => {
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
    });

    // Sort dates in descending order (newest first)
    const sortedGroups = Object.entries(groups).sort(
      ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
    );

    return sortedGroups;
  }, [transactions]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-black">Transaction History</h2>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-xl"></div>
                    <div className="space-y-2">
                      <div className="h-5 bg-gray-300 rounded w-32"></div>
                      <div className="h-4 bg-gray-300 rounded w-24"></div>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="h-6 bg-gray-300 rounded w-20"></div>
                    <div className="h-4 bg-gray-300 rounded w-16"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-black">Transaction History</h2>
        </div>
        <div className="text-center py-8">
          <div className="text-red-600 mb-2">Failed to load transactions</div>
          <div className="text-sm text-gray-500">
            Please refresh the page to try again
          </div>
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-black">Transaction History</h2>
        </div>
        <div className="text-center py-8">
          <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <div className="text-gray-600 mb-2">No transactions yet</div>
          <div className="text-sm text-gray-500">
            Transactions will appear here when bills are added or settled
          </div>
        </div>
      </div>
    );
  }

  const displayGroups = showAll
    ? groupedTransactions
    : groupedTransactions.slice(0, 2);

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-black">Transaction History</h2>
        {groupedTransactions.length > 2 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            {showAll
              ? "Show less"
              : `Show all (${groupedTransactions.length} days)`}
          </button>
        )}
      </div>

      <div className="space-y-4">
        {displayGroups.map(([date, dayTransactions]) => (
          <div key={date} className="space-y-4">
            {/* Date Header */}
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-px bg-gray-300 flex-1"></div>
              <h4 className="text-sm font-medium text-gray-600 px-3 py-1 bg-gray-100 rounded-full">
                {date}
              </h4>
              <div className="h-px bg-gray-300 flex-1"></div>
            </div>

            {/* Transactions for this date */}
            <div className="space-y-4">
              {dayTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:bg-gray-100 transition-all duration-200"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center  `}
                      >
                        {transaction.type === "ADD_BILL" ? (
                          <Wallet className="w-5 h-5 " />
                        ) : (
                          <CreditCard className="w-5 h-5 text-green-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-black">
                          {transaction.name}
                        </h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              transaction.type === "ADD_BILL"
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {transaction.type === "ADD_BILL"
                              ? "Bill Added"
                              : "Bill Settled"}
                          </span>
                          <span>•</span>
                          <span>{transaction.paidBy}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-xl font-bold ${
                          transaction.type === "ADD_BILL"
                            ? "text-red-600"
                            : "text-green-600"
                        }`}
                      >
                        ${transaction.amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {transaction.amount.toFixed(2)} USDC
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
