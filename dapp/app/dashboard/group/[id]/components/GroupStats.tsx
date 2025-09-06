import { calculateGroupSettledPercentage, formatI128ToUSD } from "@/lib/utils";
import { Activity, PieChart, Users, Wallet } from "lucide-react";

function GroupStats({
  totalExpenses,
  userDebtBalance,
  totalMembers,
  totalBills,
  settledPercentage,
}: {
  totalExpenses: string;
  userDebtBalance: bigint;
  totalMembers: number;
  totalBills: number;
  settledPercentage: number;
}) {
  console.log(userDebtBalance, "coomm");
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
            <Wallet className="w-5 h-5 text-gray-700" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Your Balance</p>
            <p
              className={`text-lg font-bold ${
                Number(userDebtBalance) > 0 ? "text-red-600" : "text-black"
              }`}
            >
              {formatI128ToUSD(userDebtBalance)}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Members</p>
            <p className="text-lg font-bold text-black">{totalMembers}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
            <Activity className="w-5 h-5 text-gray-700" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Active Bills</p>
            {/* TODO: Reduce to find only active */}
            <p className="text-lg font-bold text-black">{totalBills}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
            <PieChart className="w-5 h-5 text-gray-700" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Settled</p>
            <p className="text-lg font-bold text-black">
              {calculateGroupSettledPercentage(
                Number(totalExpenses),
                totalMembers,
                Number(userDebtBalance)
              )}
              %
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GroupStats;
