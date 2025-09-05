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
import { useAuthStore } from "@/stores/authStore";
import useCavos from "@/hooks/useCavos";
import { useValidateFriendInput } from "@/hooks/useValidateUserInput";
import {
  BROKE_TOGETHER_CA,
  isWalletAddress,
  normalizeAddress,
} from "@/lib/utils";
import { formatAmount } from "cavos-service-sdk";
import { useState } from "react";
import { byteArray, shortString } from "starknet";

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
  const user = useAuthStore((state) => state.user);
  let user_wallet = user?.wallet_address;
  let accessToken = localStorage.getItem("accessToken");
  const [newFriendInput, setNewFriendInput] = useState("");
  const isValid = useValidateFriendInput(newFriendInput);
  const handleAddFriend = async () => {
    if (!user_wallet || !accessToken) return;
    if (!newFriendInput.trim()) return;

    setIsLoading(true);
    try {
      let call;
      let { uint256: formatted_group } = await formatAmount(Number(groupId));

      if (isWalletAddress(newFriendInput)) {
        console.log("adding by address");
        // Add by wallet address
        call = {
          contractAddress: BROKE_TOGETHER_CA,
          entrypoint: "add_member",
          calldata: [groupId, newFriendInput],
        };
      } else {
        console.log("adding by username");
        console.log(shortString.encodeShortString(newFriendInput));
        // Add by username (felt252)
        call = {
          contractAddress: BROKE_TOGETHER_CA,
          entrypoint: "add_member_by_username",
          calldata: [formatted_group, newFriendInput],
        };
      }

      console.log(call, user_wallet, accessToken, "call");

      const result = await cavosAuth.executeCalls(
        user_wallet,
        [call],
        accessToken
      );

      console.log("Add Friend Result:", result);
      setNewFriendInput("");
      setIsAddFriendModalOpen(false);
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
          </div>
        </div>

        <ModalFooter>
          <Button
            variant="outline"
            onClick={() => setIsAddFriendModalOpen(false)}
          >
            Cancel
          </Button>
          <div>
            <Button
              onClick={handleAddFriend}
              disabled={!newFriendInput.trim() || isLoading}
            >
              {isLoading ? "Adding..." : "Add Friend"}
            </Button>
            {isValid === false && (
              <p className="text-red-500 text-sm">Not a registered user</p>
            )}
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default AddFriendModal;
