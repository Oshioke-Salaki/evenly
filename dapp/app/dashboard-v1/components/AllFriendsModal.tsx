import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import FriendCard from "./FriendCard";

interface AllFriendsModalProps {
  isViewFriendsModalOpen: boolean;
  setIsViewFriendsModalOpen: (val: boolean) => void;
  friends: { username: string; address: string }[];
  balances: Record<string, { mag: bigint; sign: boolean }>;
  groupName: string;
}
function AllFriendsModal({
  isViewFriendsModalOpen,
  setIsViewFriendsModalOpen,
  friends,
  groupName,
  balances,
}: AllFriendsModalProps) {
  return (
    <Modal
      open={isViewFriendsModalOpen}
      onOpenChange={setIsViewFriendsModalOpen}
    >
      <ModalContent className="sm:max-w-2xl">
        <ModalHeader>
          <ModalTitle>All Friends in Group</ModalTitle>
          <ModalDescription>
            Complete list of friends in{" "}
            <span className="capitalize font-medium">{groupName}</span>
          </ModalDescription>
        </ModalHeader>

        <div className="py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {friends.map((friend, i) => (
              <FriendCard
                friend={{ ...friend, balance: balances[friend.address] }}
                key={i}
              />
            ))}
          </div>
        </div>

        <ModalFooter>
          <Button
            variant="outline"
            onClick={() => setIsViewFriendsModalOpen(false)}
          >
            Close
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default AllFriendsModal;
