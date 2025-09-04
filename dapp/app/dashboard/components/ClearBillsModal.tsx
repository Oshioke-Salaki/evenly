import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";

interface ClearBillsModalProps {
  isClearBillsModalOpen: boolean;
  setIsClearBillsModalOpen: (val: boolean) => void;
  bills: any;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

function ClearBillsModal({
  isClearBillsModalOpen,
  setIsClearBillsModalOpen,
  bills,
  isLoading,
  setIsLoading,
}: ClearBillsModalProps) {
  const calculateTotalDebt = () => {
    return bills.reduce((total: any, bill: any) => {
      const userDebt = bill.debts.find((debt: any) => debt.userId === "4");
      return total + (userDebt ? userDebt.amount : 0);
    }, 0);
  };

  const handleClearAllBills = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    console.log("Clearing all outstanding bills");
    setIsClearBillsModalOpen(false);
    setIsLoading(false);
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
            <p className="text-2xl font-bold text-black">
              ${calculateTotalDebt().toLocaleString()}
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
            onClick={handleClearAllBills}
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
