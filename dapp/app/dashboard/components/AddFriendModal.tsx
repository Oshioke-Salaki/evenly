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
import { useState } from "react";

interface AddFriendModalProps {
  isAddFriendModalOpen: boolean;
  setIsAddFriendModalOpen: (val: boolean) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}
function AddFriendModal({
  isAddFriendModalOpen,
  setIsAddFriendModalOpen,
  isLoading,
  setIsLoading,
}: AddFriendModalProps) {
  const [newFriendInput, setNewFriendInput] = useState("");
  const handleAddFriend = async () => {
    if (!newFriendInput.trim()) return;

    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log("Adding friend:", newFriendInput);
    setNewFriendInput("");
    setIsAddFriendModalOpen(false);
    setIsLoading(false);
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
          <Button
            onClick={handleAddFriend}
            disabled={!newFriendInput.trim() || isLoading}
          >
            {isLoading ? "Adding..." : "Add Friend"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default AddFriendModal;
