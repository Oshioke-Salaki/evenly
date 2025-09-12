import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

function GroupOverview({
  groupData,
  groupId,
}: {
  groupData: any;
  groupId: number;
}) {
  const router = useRouter();
  return (
    <div className="bg-gradient-to-br from-gray-800 to-black rounded-3xl p-6 text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gray-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gray-300 rounded-full blur-2xl"></div>
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base lg:text-2xl font-bold mb-1 lg:mb-2">
              Group Overview
            </h2>
            <p className="text-gray-300 text-xs lg:text-base">
              Track expenses and settle debts
            </p>
          </div>
          <div className="text-right">
            <div className="text-lg lg:text-3xl font-bold">
              ${Number(groupData.total_expenses) / 100}
            </div>
            <div className="text-gray-400 text-sm">Total Spending</div>
          </div>
        </div>

        <button
          onClick={() => router.push(`/dashboard/groups/${groupId}/add-bill`)}
          className="w-full lg:w-fit px-8 bg-[#B3DE01]  text-black py-2 lg:py-3 rounded-xl font-semibold text-sm lg:text-base transition-colors duration-200 hover:bg-[#A3CE01] flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Bill</span>
        </button>
      </div>
    </div>
  );
}

export default GroupOverview;
