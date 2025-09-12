"use client";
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
import { useValidateFriendInput } from "@/hooks/useValidateUserInput";
import { BROKE_TOGETHER_CA, isWalletAddress } from "@/lib/utils";
import { useProfile } from "@/stores/profileStore";
import { useState } from "react";
import toast from "react-hot-toast";
import { cairo } from "starknet";

interface AddFriendModalProps {
  groupId: string;
  isAddFriendModalOpen: boolean;
  setIsAddFriendModalOpen: (val: boolean) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}
function AddFriendModal({
  groupId,
  isAddFriendModalOpen,
  setIsAddFriendModalOpen,
  isLoading,
  setIsLoading,
}: AddFriendModalProps) {
  const { cavosAuth } = useCavos();
  const { address, accessToken, setAccessToken } = useProfile();
  const [newFriendInput, setNewFriendInput] = useState("");
  const isValid = useValidateFriendInput(newFriendInput);
  const handleAddFriend = async () => {
    if (!address || !accessToken) return;
    if (!newFriendInput.trim()) return;

    setIsLoading(true);
    try {
      let call;

      if (isWalletAddress(newFriendInput)) {
        // Add by wallet address
        call = {
          contractAddress: BROKE_TOGETHER_CA,
          entrypoint: "add_member",
          calldata: [cairo.uint256(groupId), newFriendInput.toLowerCase()],
        };
      } else {
        // Add by username (felt252)
        call = {
          contractAddress: BROKE_TOGETHER_CA,
          entrypoint: "add_member_by_username",
          calldata: [cairo.uint256(groupId), newFriendInput.toLowerCase()],
        };
      }
      const result = await cavosAuth.executeCalls(address, [call], accessToken);

      if (result && result.txHash && result.accessToken) {
        setAccessToken(result.accessToken);

        toast.success("Friend added successfully!");
        setIsAddFriendModalOpen(false);
      }
      if (result.error) {
        toast.error(result.error);
      }
      setNewFriendInput("");
    } catch (error) {
      console.error("Error adding friend:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={isAddFriendModalOpen} onOpenChange={setIsAddFriendModalOpen}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Add Friend to Group</ModalTitle>
          <ModalDescription>
            Add a friend by entering their username or wallet address.
          </ModalDescription>
        </ModalHeader>

        <div className="py-4">
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Username or Wallet Address
            </label>
            <input
              type="text"
              value={newFriendInput}
              onChange={(e) => setNewFriendInput(e.target.value)}
              placeholder="Enter username or wallet address..."
              className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            />
            {isValid === false && (
              <p className="text-red-500 text-sm py-1">Not a registered user</p>
            )}
          </div>
        </div>

        <ModalFooter>
          <Button onClick={() => setIsAddFriendModalOpen(false)}>Cancel</Button>
          <div>
            <Button
              onClick={handleAddFriend}
              disabled={!newFriendInput.trim() || isLoading}
            >
              {isLoading ? "Adding..." : "Add Friend"}
            </Button>
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default AddFriendModal;
