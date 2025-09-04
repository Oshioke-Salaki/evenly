'use client';

import AnalyticsGraph from './AnalyticsGraph';
import StatsCard from './StatsCard';

interface ActivitiesOverviewProps {
  analyticsData: {
    month: string;
    spent: number;
  }[];
  totalSpent: number;
  spendingChange: number;
  totalDebt: number;
  totalGroups: number;
  debtChange: number;
  groupsChange: number;
}

export default function ActivitiesOverview({
  analyticsData,
  totalSpent,
  spendingChange,
  totalDebt,
  totalGroups,
  debtChange,
  groupsChange
}: ActivitiesOverviewProps) {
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
          <AnalyticsGraph
            data={analyticsData}
            totalSpent={totalSpent}
            changePercent={spendingChange}
          />
        </div>

        {/* Stats Card */}
        <div className="order-1 lg:order-2">
          <StatsCard
            totalDebt={totalDebt}
            totalGroups={totalGroups}
            debtChange={debtChange}
            groupsChange={groupsChange}
          />
        </div>
      </div>
    </div>
  );
}
