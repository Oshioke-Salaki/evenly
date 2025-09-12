import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import useCavos from "@/hooks/useCavos";
import {
  BROKE_TOGETHER_CA,
  formatI129Balance,
  MOCK_USDC_CA,
} from "@/lib/utils";
import { useProfile } from "@/stores/profileStore";
import { useState } from "react";
import toast from "react-hot-toast";
import { cairo } from "starknet";
import { useTransactionHistory } from "@/hooks/useTransactionHistory";

interface ClearBillsModalProps {
  isClearBillsModalOpen: boolean;
  setIsClearBillsModalOpen: (val: boolean) => void;
  userDebtBalance: { mag: bigint; sign: boolean };
  groupId: number;
}

function ClearBillsModal({
  isClearBillsModalOpen,
  setIsClearBillsModalOpen,
  userDebtBalance,
  groupId,
}: ClearBillsModalProps) {
  const { cavosAuth } = useCavos();
  const { address, accessToken, username, setAccessToken } = useProfile();
  // const { addTransactionHistory } = useTransactionHistory(groupId.toString());
  const { addTransactionHistory } = useTransactionHistory();
  const [isLoading, setIsLoading] = useState(false);

  const handleClearBills = async () => {
    if (!address || !accessToken) return;
    // console.log(Number(formatI129Balance(userDebtBalance)));
    console.log(userDebtBalance, "debt balance");
    setIsLoading(true);
    try {
      let call = [
        {
          contractAddress: MOCK_USDC_CA,
          entrypoint: "approve",
          calldata: [BROKE_TOGETHER_CA, cairo.uint256(userDebtBalance.mag)],
        },
        {
          contractAddress: BROKE_TOGETHER_CA,
          entrypoint: "settle_balance",
          calldata: [cairo.uint256(groupId)],
        },
      ];

      const result = await cavosAuth.executeCalls(address, call, accessToken);
      if (result && result.txHash && username && result.accessToken) {
        setAccessToken(result.accessToken);

        // Log transaction to history
        const settlementAmount = Number(formatI129Balance(userDebtBalance));
        await addTransactionHistory({
          amount: settlementAmount * 100,
          name: "Settlement - All Outstanding Bills",
          paidBy: username,
          type: "SETTLE_BILL",
          groupId: groupId.toString(),
          userAddress: address,
        });

        toast.success("Bills cleared successfully!");
        setIsClearBillsModalOpen(false);
      }
      if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error clearing bill:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={isClearBillsModalOpen} onOpenChange={setIsClearBillsModalOpen}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Clear All Outstanding Bills</ModalTitle>
          <ModalDescription>
            This will settle all outstanding debts in this group. Are you sure
            you want to proceed?
          </ModalDescription>
        </ModalHeader>

        <div className="py-4">
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <h4 className="font-semibold text-black mb-2">
              Total Outstanding Debt
            </h4>
            <p className="text-2xl font-bold text-red-500">
              {!userDebtBalance ? "" : `$${formatI129Balance(userDebtBalance)}`}
            </p>
            <p className="text-sm text-black/60 mt-1">
              This amount will be settled across all bills in the group.
            </p>
          </div>
        </div>

        <ModalFooter>
          <Button
            variant="outline"
            onClick={() => setIsClearBillsModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => handleClearBills()}
            disabled={isLoading}
          >
            {isLoading ? "Processing..." : "Clear All Bills"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default ClearBillsModal;
