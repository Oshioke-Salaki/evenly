"use client";

import { useRouter } from "next/navigation";
import {
  Users,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  MoreHorizontal,
} from "lucide-react";
import { shortString } from "starknet";

interface GroupCardProps {
  group: any;
}

export default function GroupCard({ group }: GroupCardProps) {
  const router = useRouter();

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
  };

  const handleViewDetails = () => {
    router.push(`/dashboard/group/${group.group_id}`);
  };

  const getBalanceStatus = () => {
    if (group.isSettled) {
      return {
        text: "All settled!",
        bgColor: "bg-white",
        textColor: "text-black",
        borderColor: "border-black/20",
        icon: CheckCircle,
      };
    }

    if (group.yourBalance < 0) {
      return {
        text: `You owe ${formatBalance(group.yourBalance)}`,
        bgColor: "bg-gray-50",
        textColor: "text-gray-600",
        borderColor: "border-gray-200",
        icon: AlertCircle,
      };
    }

    if (group.yourBalance > 0) {
      return {
        text: `You're owed ${formatBalance(group.yourBalance)}`,
        bgColor: "bg-white",
        textColor: "text-black",
        borderColor: "border-black/20",
        icon: CheckCircle,
      };
    }

    return {
      text: "Even steven",
      bgColor: "bg-white",
      textColor: "text-black",
      borderColor: "border-black/20",
      icon: CheckCircle,
    };
  };

  const status = getBalanceStatus();
  const StatusIcon = status.icon;

  return (
    <div className="group-card financial-card p-6 cursor-pointer">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-2xl border border-gray-200">
            {String.fromCodePoint(parseInt(group.emoji, 16))}
          </div>
          <div>
            <h3 className="font-semibold text-black text-lg group-hover:text-gray-600 transition-colors duration-200 capitalize">
              {shortString.decodeShortString(group.name)}
            </h3>
            <div className="flex items-center space-x-2 text-black/60">
              <Users className="w-4 h-4" />
              {/* TODO: Get actual group members count */}
              <span className="text-sm">1 members</span>
            </div>
          </div>
        </div>

        <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 hover:bg-gray-50 rounded-lg">
          <MoreHorizontal className="w-4 h-4 text-black/60" />
        </button>
      </div>

      {/* Balance Status */}
      <div
        className={`${status.bgColor} ${status.borderColor} border rounded-xl p-4 mb-6`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-5 h-5 ${status.textColor}`} />
            <span className={`text-sm font-medium ${status.textColor}`}>
              {status.text}
            </span>
          </div>
          <div className="text-right">
            <p className="text-black text-sm font-semibold">
              {formatBalance(Number(group.total_expenses))}
            </p>
            <p className="text-black/50 text-xs">Total in group</p>
          </div>
        </div>
      </div>

      {/* Group Stats */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <span className="text-black/60 text-sm">Status</span>
          <div className="flex items-center space-x-2">
            <div
              className={`w-2 h-2 rounded-full ${
                group.isSettled ? "bg-black" : "bg-gray-500"
              }`}
            ></div>
            <span className="text-black font-medium text-sm">
              {group.isSettled ? "Settled" : "Pending"}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={handleViewDetails}
          className="bg-white hover:bg-gray-50 border border-black/20 text-black hover:text-black py-2 px-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-1 group/btn text-sm"
        >
          <span>View Details</span>
          <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform duration-200" />
        </button>

        <button className="bg-black hover:bg-gray-800 text-white py-2 px-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-1 group/btn text-sm">
          <span>Settle Debt</span>
        </button>
      </div>
    </div>
  );
}
