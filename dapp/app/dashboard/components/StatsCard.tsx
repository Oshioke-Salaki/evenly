"use client";

import { Users, DollarSign, TrendingUp, TrendingDown } from "lucide-react";

interface StatsCardProps {
  totalDebt: number;
  totalGroups: number;
  debtChange: number;
  groupsChange: number;
}

export default function StatsCard({
  totalDebt,
  totalGroups,
  debtChange,
  groupsChange,
}: StatsCardProps) {
  const isDebtPositive = debtChange >= 0;
  const isGroupsPositive = groupsChange >= 0;

  return (
    <div className="financial-card p-4">
      {/* Header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-black">Overview</h3>
      </div>

      {/* Total Debt */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-secondary/10 border border-secondary/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-3 h-3 text-secondary" />
            </div>
            <span className="text-sm font-medium text-black">Total Debt</span>
          </div>
          <div className="flex items-center space-x-1">
            {isDebtPositive ? (
              <TrendingUp className="w-3 h-3 text-red-500" />
            ) : (
              <TrendingDown className="w-3 h-3 text-red-500" />
            )}
            <span className="text-xs font-medium text-red-500">
              {isDebtPositive ? "+" : ""}
              {debtChange.toFixed(1)}%
            </span>
          </div>
        </div>
        <p className="text-xl font-bold text-black">
          ${totalDebt.toLocaleString()}
        </p>
      </div>

      {/* Divider */}
      <div className="border-t border-black/20 mb-4"></div>

      {/* Total Groups */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-secondary/10 border border-secondary/20 rounded-lg flex items-center justify-center">
              <Users className="w-3 h-3 text-secondary" />
            </div>
            <span className="text-sm font-medium text-black">Total Groups</span>
          </div>
          <div className="flex items-center space-x-1">
            {isGroupsPositive ? (
              <TrendingUp className="w-3 h-3 text-red-500" />
            ) : (
              <TrendingDown className="w-3 h-3 text-red-500" />
            )}
            <span className="text-xs font-medium text-red-500">
              {isGroupsPositive ? "+" : ""}
              {groupsChange.toFixed(1)}%
            </span>
          </div>
        </div>
        <p className="text-xl font-bold text-black">{totalGroups}</p>
      </div>
    </div>
  );
}
