"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AppHeader } from "../../../components/navigation/AppHeader";
import { useProfile } from "@/stores/profileStore";
import useCavos from "@/hooks/useCavos";
import { BROKE_TOGETHER_CA } from "@/lib/utils";
import { byteArray, cairo } from "starknet";
import { readContractRaw } from "@/hooks/useBlockchain";
import { formatStarknetAddress } from "@/lib/utils";
import { shortString } from "starknet";
import { useTransactionHistory } from "@/hooks/useTransactionHistory";
import toast from "react-hot-toast";

function AddBillPageContent() {
  const router = useRouter();
  const { id: groupId } = useParams();
  const { address, accessToken, username, setAccessToken } = useProfile();
  const { cavosAuth } = useCavos();

  const { addTransactionHistory } = useTransactionHistory();

  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    paidBy: username || "",
  });

  const [billTab, setBillTab] = useState<"manual" | "receipt">("manual");
  const [uploadedReceipt, setUploadedReceipt] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<{
    name: string;
    amount: string;
  } | null>(null);
  const [groupMembersData, setGroupMembersData] = useState<
    { username: string; address: string }[]
  >([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch group members if groupId is provided
  useEffect(() => {
    async function fetchMembers() {
      if (!groupId || Number(groupId) === 0) return;

      try {
        const group_members_addresses = (await readContractRaw(
          "get_group_members",
          [groupId]
        )) as string[];

        if (
          !group_members_addresses ||
          !Array.isArray(group_members_addresses) ||
          group_members_addresses.length === 0
        )
          return;

        // Fetch usernames in parallel
        const memberResults = await Promise.all(
          group_members_addresses.map(async (address: string) => {
            const username = await readContractRaw("get_username_by_address", [
              address,
            ]);
            return {
              username: shortString.decodeShortString(username as string),
              address: formatStarknetAddress(address),
            };
          })
        );

        setGroupMembersData(memberResults);
      } catch (err) {
        console.error("❌ Error fetching group members:", err);
      }
    }

    fetchMembers();
  }, [groupId]);

  const handleBack = () => {
    router.back();
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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
    setFormData((prev) => ({
      ...prev,
      name: mockExtractedData.name,
      amount: mockExtractedData.amount,
    }));
    setIsLoading(false);
  };

  const resetBillModal = () => {
    setFormData({ name: "", amount: "", paidBy: "you" });
    setBillTab("manual");
    setUploadedReceipt(null);
    setExtractedData(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId) return;

    if (!address || !accessToken) {
      toast.error("Please connect your wallet first");
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.amount.trim() ||
      !formData.paidBy.trim()
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const cleanAmount = Number(Number(formData.amount).toFixed(2)) * 100;
      const result = await cavosAuth.executeCalls(
        address,
        [
          {
            contractAddress: BROKE_TOGETHER_CA,
            entrypoint: "add_expense",
            calldata: [
              cairo.uint256(Number(groupId)),
              cairo.uint256(cleanAmount),
              byteArray.byteArrayFromString(formData.name),
            ],
          },
        ],
        accessToken
      );

      if (result && result.txHash && username && result.accessToken) {
        setAccessToken(result.accessToken);

        // Log transaction to history
        await addTransactionHistory({
          amount: cleanAmount,
          name: formData.name,
          paidBy: username,
          type: "ADD_BILL",
          groupId: groupId.toString(),
          userAddress: address,
        });

        toast.success("Bill added successfully!");
        resetBillModal();
        router.back();
      }

      if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error adding bill:", error);
      toast.error("Failed to add bill. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 ">
      <AppHeader title="Add Bill" onBack={handleBack} />

      <main className="px-4 py-6 lg:max-w-2xl lg:mx-auto lg:bg-white lg:rounded-3xl lg:p-10 lg:shadow-sm lg:mt-6">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-white rounded-xl p-4"
        >
          {/* Tabs */}
          {/* <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
            {/* <button
              type="button"
              onClick={() => setBillTab("manual")}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                billTab === "manual"
                  ? "bg-white text-black shadow-sm"
                  : "text-black/60 hover:text-black"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Manual Entry</span>
            </button> */}
          {/* <button
              type="button"
              onClick={() => setBillTab("receipt")}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                billTab === "receipt"
                  ? "bg-white text-black shadow-sm"
                  : "text-black/60 hover:text-black"
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Upload Receipt</span>
            </button> */}
          {/* </div>  */}

          {/* {billTab === "manual" ? ( */}
          <>
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Bill Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Dinner at Restaurant"
                className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent transition-all duration-200"
                required
              />
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Amount *
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent transition-all duration-200"
                required
              />
            </div>
          </>
          {/* ) : ( */}
          {/* <div>
              <label className="block text-sm font-medium text-black mb-2">
                Upload Receipt
              </label>
              {!uploadedReceipt ? (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[#B3DE01] transition-colors duration-200">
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
                      <FileText className="w-8 h-8 text-[#B3DE01]" />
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
                      type="button"
                      onClick={() => {
                        setUploadedReceipt(null);
                        setExtractedData(null);
                        setFormData((prev) => ({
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
                    <div className="mt-4 flex items-center space-x-2 text-[#B3DE01]">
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
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-black text-sm focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent"
                        />
                      </div>
                      <div className="bg-white border border-gray-200 rounded-lg p-3">
                        <label className="block text-xs font-medium text-black/60 mb-1">
                          Extracted Amount
                        </label>
                        <input
                          type="number"
                          name="amount"
                          value={formData.amount}
                          onChange={handleInputChange}
                          step="0.01"
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-black text-sm focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )} */}

          {/* Paid By */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Paid By *
            </label>
            <select
              name="paidBy"
              value={formData.paidBy}
              disabled={true}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent transition-all duration-200 disabled:cursor-not-allowed opacity-60"
            >
              <option value="you">You</option>
              {groupMembersData.map((friend, i) => (
                <option key={i} value={friend.username}>
                  {friend.username}
                </option>
              ))}
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={
              !formData.name.trim() || !formData.amount.trim() || isSubmitting
            }
            className="w-full bg-black text-white py-3 rounded-full font-semibold text-sm lg:text-lg transition-colors duration-200 hover:bg-[#A3CE01] disabled:opacity-50 disabled:cursor-not-allowed hover:text-black"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />
                {billTab === "receipt" ? "Processing..." : "Adding..."}
              </>
            ) : (
              "Add Bill"
            )}
          </button>
        </form>
      </main>
    </div>
  );
}

export default function AddBillPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#B3DE01]" />
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      <AddBillPageContent />
    </Suspense>
  );
}
