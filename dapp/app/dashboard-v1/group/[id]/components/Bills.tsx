import BillDetailsModal from "@/app/dashboard-v1/components/BillDetailsModal";
import { Button } from "@/components/ui/button";
import { formatEpochTimeLong } from "@/lib/utils";
import {
  ArrowRight,
  Calendar,
  Clock,
  CreditCard,
  MoreHorizontal,
  Plus,
  Receipt,
} from "lucide-react";

import { useState } from "react";

function Bills({
  setIsClearBillsModalOpen,
  setIsAddBillModalOpen,
  groupBills,
  isOweing,
  groupMembersData,
}: {
  setIsClearBillsModalOpen: (val: boolean) => void;
  setIsAddBillModalOpen: (val: boolean) => void;
  groupBills: any;
  isOweing: boolean;
  groupMembersData: { username: string; address: string }[];
}) {
  const [isBillDetailsModalOpen, setIsBillDetailsModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  return (
    <div className="lg:col-span-2">
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-black">All Bills</h2>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 hover:bg-gray-50"
              onClick={() => setIsAddBillModalOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Bill
            </Button>
            {isOweing && (
              <Button
                variant="outline"
                size="sm"
                className="border-gray-300 hover:bg-gray-50"
                onClick={() => setIsClearBillsModalOpen(true)}
              >
                <Receipt className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {groupBills?.map((bill: any, i: number) => (
            <div
              key={i}
              className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:bg-gray-100 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      bill.description.includes("Hotel")
                        ? "bg-blue-50"
                        : bill.description.includes("Dinner")
                        ? "bg-gray-100"
                        : "bg-gray-100"
                    }`}
                  >
                    <CreditCard
                      className={`w-5 h-5 ${
                        bill.description.includes("Hotel")
                          ? "text-blue-600"
                          : bill.description.includes("Dinner")
                          ? "text-gray-700"
                          : "text-gray-700"
                      }`}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-black">
                      {bill.description}
                    </h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span>{formatEpochTimeLong(bill.timestamp)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-black">
                    ${Number(bill.amount)}
                  </p>
                </div>
              </div>

              {/* <div className="space-y-2">
              {bill.debts.slice(0, 2).map((debt, debtIndex) => (
                <div
                  key={debtIndex}
                  className="flex items-center justify-between py-2 px-3 bg-white rounded-lg border border-gray-200"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {debt.username}
                    </span>
                    <span className="text-xs text-gray-400">owes</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-black">
                      ${debt.amount.toFixed(2)}
                    </span>
                    <AlertCircle className="w-3 h-3 text-yellow-500" />
                  </div>
                </div>
              ))}
              {bill.debts.length > 2 && (
                <div className="text-center py-2">
                  <span className="text-xs text-gray-500">
                    +{bill.debts.length - 2} more debts
                  </span>
                </div>
              )}
            </div> */}

              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 hover:text-blue-700"
                    onClick={() => {
                      setSelectedBill(bill);
                      setIsBillDetailsModalOpen(true);
                    }}
                  >
                    View Details
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bill Details Modal */}
      <BillDetailsModal
        isBillDetailsModalOpen={isBillDetailsModalOpen}
        setIsBillDetailsModalOpen={setIsBillDetailsModalOpen}
        bill={selectedBill}
        groupMembersData={groupMembersData}
      />
    </div>
  );
}

export default Bills;
