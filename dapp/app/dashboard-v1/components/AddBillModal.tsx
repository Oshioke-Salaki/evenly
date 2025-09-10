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
import { FileText, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/stores/profileStore";
import useCavos from "@/hooks/useCavos";
import { BROKE_TOGETHER_CA } from "@/lib/utils";
import { byteArray, cairo } from "starknet";
import toast from "react-hot-toast";
import { useTransactionHistory } from "@/hooks/useTransactionHistory";

interface AddBillModalProps {
  groupId: number;
  isAddBillModalOpen: boolean;
  setIsAddBillModalOpen: (val: boolean) => void;
  friends: { username: string; address: string }[];
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

function AddBillModal({
  groupId,
  isAddBillModalOpen,
  setIsAddBillModalOpen,
  friends,
  isLoading,
  setIsLoading,
}: AddBillModalProps) {
  const { cavosAuth } = useCavos();
  const { address, accessToken, username } = useProfile();
  const { addTransactionHistory } = useTransactionHistory();
  const [newBillData, setNewBillData] = useState({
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

  const handleAddBill = async () => {
    if (!address || !accessToken) return;
    if (
      !newBillData.name.trim() ||
      !newBillData.amount.trim() ||
      !newBillData.paidBy.trim()
    )
      return;

    setIsLoading(true);
    try {
      const cleanAmount =
        parseFloat(Number(newBillData.amount).toFixed(2)) * 100;
      const result = await cavosAuth.executeCalls(
        address,
        [
          {
            contractAddress: BROKE_TOGETHER_CA,
            entrypoint: "add_expense",
            calldata: [
              cairo.uint256(groupId),
              cairo.uint256(newBillData.amount),
              byteArray.byteArrayFromString(newBillData.name),
            ],
          },
        ],
        accessToken
      );
      if (result && result.txHash && username) {
        // Log transaction to history
        await addTransactionHistory({
          amount: parseFloat(newBillData.amount),
          name: newBillData.name,
          paidBy: username,
          type: "ADD_BILL",
          groupId: groupId.toString(),
          userAddress: address,
        });

        toast.success("Bill added successfully!");
        setIsAddBillModalOpen(false);
      }
      if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error adding bill:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReceiptUpload = async (file: File) => {
    setUploadedReceipt(file);
    setIsLoading(true);

    // Simulate receipt processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock extracted data (in real app, this would come from OCR/AI service)
    const mockExtractedData = {
      name: `Receipt from ${file.name.split(".")[0]}`,
      amount: (Math.random() * 200 + 20).toFixed(2), // Random amount between $20-$220
    };

    setExtractedData(mockExtractedData);
    setNewBillData((prev) => ({
      ...prev,
      name: mockExtractedData.name,
      amount: mockExtractedData.amount,
    }));
    setIsLoading(false);
  };

  const resetBillModal = () => {
    setNewBillData({ name: "", amount: "", paidBy: "you" });
    setBillTab("manual");
    setUploadedReceipt(null);
    setExtractedData(null);
  };

  return (
    <Modal
      open={isAddBillModalOpen}
      onOpenChange={(open) => {
        if (!open) {
          resetBillModal();
        }
        setIsAddBillModalOpen(open);
      }}
    >
      <ModalContent className="sm:max-w-lg">
        <ModalHeader>
          <ModalTitle>Add New Bill</ModalTitle>
          <ModalDescription>
            Create a new bill for the group expenses.
          </ModalDescription>
        </ModalHeader>

        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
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

        <div className="py-4 space-y-4">
          {billTab === "manual" ? (
            <>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Bill Name
                </label>
                <input
                  type="text"
                  value={newBillData.name}
                  onChange={(e) =>
                    setNewBillData((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="e.g., Dinner at Restaurant"
                  className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  value={newBillData.amount}
                  onChange={(e) =>
                    setNewBillData((prev) => ({
                      ...prev,
                      amount: e.target.value,
                    }))
                  }
                  placeholder="0.00"
                  step="0.01"
                  className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Upload Receipt
              </label>
              {!uploadedReceipt ? (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary transition-colors duration-200">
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
                    <p className="text-black font-medium mb-2">
                      Click to upload receipt
                    </p>
                    <p className="text-black/60 text-sm">
                      Supports JPG, PNG, PDF
                    </p>
                  </label>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-8 h-8 text-primary" />
                      <div>
                        <p className="text-black font-medium">
                          {uploadedReceipt.name}
                        </p>
                        <p className="text-black/60 text-sm">
                          {(uploadedReceipt.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setUploadedReceipt(null);
                        setExtractedData(null);
                        setNewBillData((prev) => ({
                          ...prev,
                          name: "",
                          amount: "",
                        }));
                      }}
                      className="text-black/40 hover:text-black/60"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {isLoading && (
                    <div className="mt-4 flex items-center space-x-2 text-primary">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">
                        Extracting data from receipt...
                      </span>
                    </div>
                  )}

                  {extractedData && !isLoading && (
                    <div className="mt-4 space-y-3">
                      <div className="bg-white border border-gray-200 rounded-lg p-3">
                        <label className="block text-xs font-medium text-black/60 mb-1">
                          Extracted Bill Name
                        </label>
                        <input
                          type="text"
                          value={newBillData.name}
                          onChange={(e) =>
                            setNewBillData((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-black text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>
                      <div className="bg-white border border-gray-200 rounded-lg p-3">
                        <label className="block text-xs font-medium text-black/60 mb-1">
                          Extracted Amount
                        </label>
                        <input
                          type="number"
                          value={newBillData.amount}
                          onChange={(e) =>
                            setNewBillData((prev) => ({
                              ...prev,
                              amount: e.target.value,
                            }))
                          }
                          step="0.01"
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-black text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Paid By
            </label>
            <select
              value={newBillData.paidBy}
              disabled={true}
              onChange={(e) =>
                setNewBillData((prev) => ({
                  ...prev,
                  paidBy: e.target.value,
                }))
              }
              className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            >
              <option value="you">You</option>
              {friends.map((friend, i) => (
                <option key={i} value={friend.username}>
                  {friend.username}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ModalFooter>
          <Button
            variant="outline"
            onClick={() => {
              resetBillModal();
              setIsAddBillModalOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddBill}
            disabled={
              !newBillData.name.trim() ||
              !newBillData.amount.trim() ||
              isLoading
            }
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {billTab === "receipt" ? "Processing..." : "Adding..."}
              </>
            ) : (
              "Add Bill"
            )}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default AddBillModal;
