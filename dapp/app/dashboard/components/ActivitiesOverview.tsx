"use client";

import { useContractRead } from "@/hooks/useBlockchain";
import AnalyticsGraph from "./AnalyticsGraph";
import StatsCard from "./StatsCard";
import { BROKE_TOGETHER_CA } from "@/lib/utils";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { useProfile } from "@/stores/profileStore";
import { useEffect } from "react";

interface ActivitiesOverviewProps {
  analyticsData: {
    month: string;
    spent: number;
  }[];
  totalSpent: number;
  totalGroups: number;
}

export default function ActivitiesOverview({
  analyticsData,
  totalSpent,
  totalGroups,
}: ActivitiesOverviewProps) {
  const { address } = useProfile();
  const {
    data: totalDebt,
    refetch: refetchTotalDebt,
    isLoading: isLoadingTotalDebt,
    isFetching: isFetchingTotalDebt,
  } = useContractRead(
    BROKE_TOGETHER_CA,
    BROKE_TOGETHER_ABI,
    "get_user_total_debt",
    [address]
  );

  useEffect(() => {
    console.log(totalDebt);
  }, [totalDebt]);
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-black">Activity Overview</h2>
        <div className="flex items-center space-x-2 text-black/60">
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <span className="text-sm">Live data</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Analytics Graph */}
        <div className="order-2 lg:order-1">
          <AnalyticsGraph data={analyticsData} totalSpent={totalSpent} />
        </div>

        {/* Stats Card */}
        <div className="order-1 lg:order-2">
          <StatsCard totalDebt={Number(totalDebt)} totalGroups={totalGroups} />
        </div>
      </div>
    </div>
  );
}
