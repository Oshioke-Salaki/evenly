"use client";
import { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  CreditCard, 
  User, 
  Receipt,
  X,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { formatEpochTimeLong } from "@/lib/utils";

interface BillDetailsModalProps {
  isBillDetailsModalOpen: boolean;
  setIsBillDetailsModalOpen: (val: boolean) => void;
  bill: any;
  groupMembersData: { username: string; address: string }[];
}

function BillDetailsModal({
  isBillDetailsModalOpen,
  setIsBillDetailsModalOpen,
  bill,
  groupMembersData,
}: BillDetailsModalProps) {
  if (!bill || !groupMembersData) return null;

  const getMemberName = (address: string) => {
    if (!address) return 'Unknown';
    const member = groupMembersData.find(m => m.address === address);
    return member ? member.username : address.slice(0, 6) + '...' + address.slice(-4);
  };

  const formatAmount = (amount: any) => {
    if (!amount) return '0.00';
    return Number(amount).toFixed(2);
  };

  const getDebtStatus = (debt: any) => {
    // This would need to be determined based on your debt tracking logic
    // For now, we'll show a placeholder
    return {
      isPaid: false,
      isOverdue: false,
    };
  };

  return (
    <Modal
      open={isBillDetailsModalOpen}
      onOpenChange={(open) => {
        if (!open) {
          setIsBillDetailsModalOpen(false);
        }
      }}
    >
      <ModalContent>
        <ModalHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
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
                <ModalTitle className="text-xl font-bold text-black capitalize">
                  {bill.description || 'Untitled Bill'}
                </ModalTitle>
                <ModalDescription className="text-gray-600">
                    Created by {getMemberName(bill.paidBy)}
                </ModalDescription>
              </div>
            </div>
            
          </div>
        </ModalHeader>

        <div className="space-y-6">
          {/* Bill Summary */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-black">Bill Summary</h3>
              <div className="text-right">
                <p className="text-2xl font-bold text-black">
                  ${formatAmount(bill.amount)}
                </p>
                <p className="text-sm text-gray-500">
                  {formatAmount(bill.amount)} USDC
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="font-medium text-black">
                  {bill.timestamp ? formatEpochTimeLong(bill.timestamp) : 'Unknown date'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600">Paid by:</span>
                <span className="font-medium text-black">
                  {bill.paidBy}
                </span>
              </div>
            </div>
          </div>

          {/* Debts Breakdown */}
          {bill.debts && bill.debts.length > 0 && (
            <div>
              <h3 className="font-semibold text-black mb-4">Debts Breakdown</h3>
              <div className="space-y-3">
                {bill.debts.map((debt: any, index: number) => {
                  const status = getDebtStatus(debt);
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                        <div>
                          <p className="font-medium text-black">
                            {getMemberName(debt.username)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {debt.username}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <p className="font-semibold text-black">
                            ${formatAmount(debt.amount)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatAmount(debt.amount)} USDC
                          </p>
                        </div>
                        
                        <div className="flex items-center">
                          {status.isPaid ? (
                            <div className="flex items-center space-x-1 text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              <span className="text-xs font-medium">Paid</span>
                            </div>
                          ) : status.isOverdue ? (
                            <div className="flex items-center space-x-1 text-red-600">
                              <AlertCircle className="w-4 h-4" />
                              <span className="text-xs font-medium">Overdue</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-1 text-yellow-600">
                              <AlertCircle className="w-4 h-4" />
                              <span className="text-xs font-medium">Pending</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bill Notes/Description */}
          {bill.notes && (
            <div>
              <h3 className="font-semibold text-black mb-2">Notes</h3>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <p className="text-gray-700 text-sm">{bill.notes}</p>
              </div>
            </div>
          )}
        </div>

       
      </ModalContent>
    </Modal>
  );
}

export default BillDetailsModal;
