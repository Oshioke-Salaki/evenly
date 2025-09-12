import {
  formatBalance,
  formatEpochTimeLong,
  formatStarknetAddress,
} from "@/lib/utils";
import {
  ArrowRight,
  Calendar,
  CheckCircle,
  CreditCard,
  RefreshCcw,
} from "lucide-react";
import { useRouter } from "next/navigation";
interface RecentBillsProps {
  setIsClearBillsModalOpen: (val: boolean) => void;
  userDebtBalance: { mag: bigint; sign: boolean };
  group_bills: any[];
  groupId: number;
  refetchBills: any;
  isFetchingGroupBills: boolean;
}

function RecentBills({
  setIsClearBillsModalOpen,
  userDebtBalance,
  group_bills,
  groupId,
  refetchBills,
  isFetchingGroupBills,
}: RecentBillsProps) {
  const router = useRouter();
  return (
    <>
      {/* Settle All Bills Button */}
      {userDebtBalance?.sign && Number(userDebtBalance?.mag) !== 0 && (
        <div className="flex justify-end mx-4 mb-6">
          <button
            onClick={() => setIsClearBillsModalOpen(true)}
            className="w-fit bg-transparent text-black py-3 px-4 border-[0.08px] rounded-2xl text-sm font-semibold flex items-center space-x-2 hover:bg-[#A3DE01] hover:border-[#A3DE01] transition-colors"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Settle All Bills</span>
          </button>
        </div>
      )}

      {group_bills && group_bills.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Bills
            </h3>
            <div className="flex gap-x-2 items-center">
              <button
                className="border  border-[#d7d7d7] text-black py-1 px-3 rounded-md transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-normal"
                disabled={isFetchingGroupBills}
                onClick={() => refetchBills()}
              >
                <RefreshCcw className="lg:w-4 w-3 h-3 lg:h-4" />
                <span>Refresh</span>
              </button>
              <button
                onClick={() =>
                  router.push(`/dashboard/groups/${groupId}/bills`)
                }
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <span className="text-sm font-medium">View All</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {[...group_bills]
              .reverse()
              .slice(0, 3)
              .map((bill: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() =>
                    router.push(`/dashboard/groups/${groupId}/bills`)
                  }
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-gray-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 text-sm capitalize">
                      {bill.description}
                    </h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatEpochTimeLong(bill.timestamp)}</span>
                    </div>
                    <div className="text-xs">
                      Paid by {formatStarknetAddress(bill.payer).slice(0, 5)}...
                      {formatStarknetAddress(bill.payer).slice(-4)}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">
                      {formatBalance(bill.amount)}
                    </p>
                    <p className="text-xs text-gray-500"></p>
                  </div>
                </div>
              ))}
          </div>

          {group_bills.length > 3 && (
            <div className="mt-3 pt-2 border-t border-gray-100">
              <button
                onClick={() =>
                  router.push(`/dashboard/groups/${groupId}/bills`)
                }
                className="w-full text-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                +{group_bills.length - 3} more bills
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default RecentBills;
