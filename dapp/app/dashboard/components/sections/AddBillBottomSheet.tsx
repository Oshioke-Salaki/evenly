"use client";

import { useState } from "react";
import { BottomSheet } from "../ui/BottomSheet";
import { FileText, Upload, Loader2, X, DollarSign } from "lucide-react";

interface AddBillBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddBill?: (billData: BillData) => void;
  friends?: { username: string; address: string }[];
}

interface BillData {
  name: string;
  amount: string;
  paidBy: string;
}

export function AddBillBottomSheet({
  open,
  onOpenChange,
  onAddBill,
  friends = [],
}: AddBillBottomSheetProps) {
  const [billData, setBillData] = useState({
    name: "",
    amount: "",
    paidBy: "you",
  });
  const [billTab, setBillTab] = useState<"manual" | "receipt">("manual");
  const [uploadedReceipt, setUploadedReceipt] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<{
    name: string;
    amount: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAddBill = () => {
    if (!billData.name.trim() || !billData.amount.trim()) return;

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      onAddBill?.(billData);

      // Reset form
      resetBillModal();
      setIsSubmitting(false);
      onOpenChange(false);
    }, 1000);
  };

  const handleReceiptUpload = async (file: File) => {
    setUploadedReceipt(file);
    setIsProcessing(true);

    // Simulate receipt processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock extracted data (in real app, this would come from OCR/AI service)
    const mockExtractedData = {
      name: `Receipt from ${file.name.split(".")[0]}`,
      amount: (Math.random() * 200 + 20).toFixed(2), // Random amount between $20-$220
    };

    setExtractedData(mockExtractedData);
    setBillData((prev) => ({
      ...prev,
      name: mockExtractedData.name,
      amount: mockExtractedData.amount,
    }));
    setIsProcessing(false);
  };

  const resetBillModal = () => {
    setBillData({ name: "", amount: "", paidBy: "you" });
    setBillTab("manual");
    setUploadedReceipt(null);
    setExtractedData(null);
  };

  const handleClose = () => {
    resetBillModal();
    onOpenChange(false);
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title="Add Bill"
      subtitle=""
      description="Create a new bill for the group expenses."
      showHeader={true}
      showUpload={false}
      showStar={false}
    >
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setBillTab("manual")}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
              billTab === "manual"
                ? "bg-white text-black shadow-sm"
                : "text-black/60 hover:text-black"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Manual Entry</span>
          </button>
          <button
            onClick={() => setBillTab("receipt")}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
              billTab === "receipt"
                ? "bg-white text-black shadow-sm"
                : "text-black/60 hover:text-black"
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Receipt</span>
          </button>
        </div>

        {/* Manual Entry Form */}
        {billTab === "manual" ? (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Bill Name
              </label>
              <input
                type="text"
                value={billData.name}
                onChange={(e) =>
                  setBillData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="e.g., Dinner at Restaurant"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Amount
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  value={billData.amount}
                  onChange={(e) =>
                    setBillData((prev) => ({
                      ...prev,
                      amount: e.target.value,
                    }))
                  }
                  placeholder="0.00"
                  step="0.01"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          </>
        ) : (
          /* Receipt Upload */
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Upload Receipt
            </label>
            {!uploadedReceipt ? (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-black transition-colors duration-200">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleReceiptUpload(file);
                  }}
                  className="hidden"
                  id="receipt-upload"
                />
                <label htmlFor="receipt-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-700 font-medium mb-2">
                    Click to upload receipt
                  </p>
                  <p className="text-gray-500 text-sm">
                    Supports JPG, PNG, PDF
                  </p>
                </label>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-8 h-8 text-black" />
                    <div>
                      <p className="text-gray-900 font-medium">
                        {uploadedReceipt.name}
                      </p>
                      <p className="text-gray-500 text-sm">
                        {(uploadedReceipt.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setUploadedReceipt(null);
                      setExtractedData(null);
                      setBillData((prev) => ({
                        ...prev,
                        name: "",
                        amount: "",
                      }));
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {isProcessing && (
                  <div className="mt-4 flex items-center space-x-2 text-black">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">
                      Extracting data from receipt...
                    </span>
                  </div>
                )}

                {extractedData && !isProcessing && (
                  <div className="mt-4 space-y-3">
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Extracted Bill Name
                      </label>
                      <input
                        type="text"
                        value={billData.name}
                        onChange={(e) =>
                          setBillData((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Extracted Amount
                      </label>
                      <input
                        type="number"
                        value={billData.amount}
                        onChange={(e) =>
                          setBillData((prev) => ({
                            ...prev,
                            amount: e.target.value,
                          }))
                        }
                        step="0.01"
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Paid By */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Paid By</label>
          <select
            value={billData.paidBy}
            onChange={(e) =>
              setBillData((prev) => ({
                ...prev,
                paidBy: e.target.value,
              }))
            }
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
          >
            <option value="you">You</option>
            {friends.map((friend, i) => (
              <option key={i} value={friend.username}>
                {friend.username}
              </option>
            ))}
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            onClick={handleClose}
            className="flex-1 px-6 py-3 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleAddBill}
            disabled={
              !billData.name.trim() ||
              !billData.amount.trim() ||
              isSubmitting ||
              isProcessing
            }
            className="flex-1 px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {billTab === "receipt" ? "Processing..." : "Adding..."}
                </span>
              </>
            ) : (
              "Add Bill"
            )}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
