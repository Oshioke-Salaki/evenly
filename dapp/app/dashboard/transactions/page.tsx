"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Receipt,
  Loader2,
  CreditCard,
  Users,
} from "lucide-react";
import { AppHeader } from "../components/navigation/AppHeader";
import { useProfile } from "@/stores/profileStore";
import { useUserGroups } from "@/hooks/useUserGroups";

interface Transaction {
  id: string;
  amount: number;
  name: string;
  paidBy: string;
  date: string;
  type: "ADD_BILL" | "SETTLE_BILL";
  groupId: string;
  userAddress: string;
}

function TransactionsPageContent() {
  const router = useRouter();
  const { address } = useProfile();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<
    "ALL" | "ADD_BILL" | "SETTLE_BILL"
  >("ALL");

  const { groupsData, isLoadingUserGroups } = useUserGroups(address);

  // Fetch all transactions from all groups
  useEffect(() => {
    const fetchAllTransactions = async () => {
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

        // Sort by date (newest first)
        const sortedTransactions = allTransactions.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        setTransactions(sortedTransactions);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllTransactions();
  }, [groupsData]);

  const handleBack = () => {
    router.back();
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "ADD_BILL":
        return <Receipt className="w-5 h-5 text-blue-500" />;
      case "SETTLE_BILL":
        return <CreditCard className="w-5 h-5 text-green-500" />;
      default:
        return <Receipt className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case "ADD_BILL":
        return "Bill Added";
      case "SETTLE_BILL":
        return "Bill Settled";
      default:
        return "Transaction";
    }
  };

  // Filter transactions based on search and type filter
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.paidBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "ALL" || transaction.type === filterType;
    return matchesSearch && matchesType;
  });

  // Group transactions by date
  const groupedTransactions = filteredTransactions.reduce(
    (groups, transaction) => {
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
    {} as Record<string, Transaction[]>
  );

  const sortedDateGroups = Object.entries(groupedTransactions).sort(
    ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
  );

  if (isLoading || isLoadingUserGroups) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#B3DE01]" />
          <p className="text-gray-600">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <AppHeader title="Transactions" onBack={handleBack} />

      {/* Main Content */}
      <main className="px-4 py-6">
        {/* Search and Filter */}
        <div className="space-y-4 mb-6">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex space-x-2">
            <button
              onClick={() => setFilterType("ALL")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterType === "ALL"
                  ? "bg-[#B3DE01] text-black"
                  : "bg-white text-gray-600 border border-gray-200"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType("ADD_BILL")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterType === "ADD_BILL"
                  ? "bg-[#B3DE01] text-black"
                  : "bg-white text-gray-600 border border-gray-200"
              }`}
            >
              Bills
            </button>
            <button
              onClick={() => setFilterType("SETTLE_BILL")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterType === "SETTLE_BILL"
                  ? "bg-[#B3DE01] text-black"
                  : "bg-white text-gray-600 border border-gray-200"
              }`}
            >
              Settlements
            </button>
          </div>
        </div>

        {/* Transactions List */}
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12">
            <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No transactions found
            </h3>
            <p className="text-gray-500">
              {searchQuery || filterType !== "ALL"
                ? "Try adjusting your search or filter criteria"
                : "Your transaction history will appear here"}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedDateGroups.map(([date, dateTransactions]) => (
              <div key={date}>
                {/* Date Header */}
                <div className="sticky top-0 bg-gray-50 py-2 mb-3">
                  <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                    {date}
                  </h3>
                </div>

                {/* Transactions for this date */}
                <div className="space-y-2">
                  {dateTransactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                            {getTransactionIcon(transaction.type)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">
                              {transaction.name}
                            </h4>
                            <p className="text-sm text-gray-500">
                              {getTransactionTypeLabel(transaction.type)} •{" "}
                              {transaction.paidBy}
                            </p>
                            <p className="text-xs text-gray-400">
                              {formatTime(transaction.date)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {formatAmount(transaction.amount)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#B3DE01]" />
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      <TransactionsPageContent />
    </Suspense>
  );
}
