"use client";

import { useState } from "react";
import { Users, Smile } from "lucide-react";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import useCavos from "@/hooks/useCavos";
import { BROKE_TOGETHER_CA } from "@/lib/utils";
import { byteArray } from "starknet";
import { useProfile } from "@/stores/profileStore";
import toast from "react-hot-toast";

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const popularEmojis = [
  "🍕",
  "☕",
  "🎮",
  "🏖️",
  "🎉",
  "🍻",
  "🎬",
  "🏃‍♀️",
  "📚",
  "🎵",
  "🍔",
  "✈️",
];

export default function CreateGroupModal({
  isOpen,
  onClose,
}: CreateGroupModalProps) {
  const { cavosAuth } = useCavos();

  const { user, address, accessToken } = useProfile();

  const [formData, setFormData] = useState({
    name: "",
    emoji: "🍕",
    members: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log(address, user, accessToken, "address, accessToken");

    if (!address || !accessToken) return;
    if (!formData.name.trim()) return;

    setIsSubmitting(true);

    try {
      // const members = formData.members
      //   .split(",")
      //   .map((email) => email.trim())
      //   .filter((email) => email.length > 0);

      const result = await cavosAuth.executeCalls(
        address,
        [
          {
            contractAddress: BROKE_TOGETHER_CA,
            entrypoint: "create_group",
            calldata: [
              formData.name,
              byteArray.byteArrayFromString(
                formData.emoji.codePointAt(0)?.toString(16) || ""
              ),
            ],
          },
        ],
        accessToken
      );

      if (result && result.txHash) {
        console.log(result);
        toast.success("Group created successfully!");
        onClose();
      }
      if (result.error) {
        toast.error(result.error);
      }
      console.log("TX hash:", result.txHash);
    } catch (err) {
      console.log(err);
    } finally {
      setFormData({ name: "", emoji: "🍕", members: "" });
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="sm:max-w-md">
        <ModalHeader>
          <ModalTitle>Create New Group</ModalTitle>
          <ModalDescription>
            Set up a new expense sharing group with your friends.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Group Name */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Group Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g., Weekend Trip, Dinner Club..."
              className="w-full bg-white border border-black/20 rounded-xl px-4 py-3 text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              required
            />
          </div>

          {/* Emoji Selection */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Choose an Emoji
            </label>
            <div className="grid grid-cols-6 gap-2">
              {popularEmojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, emoji }))}
                  className={`w-12 h-12 text-2xl rounded-xl border-2 transition-all duration-200 hover:scale-110 ${
                    formData.emoji === emoji
                      ? "border-primary bg-blue-50"
                      : "border-black/20 hover:border-blue-200"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Members */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Invite Members (Optional)
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-3 w-4 h-4 text-black/40" />
              <textarea
                value={formData.members}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, members: e.target.value }))
                }
                placeholder="Enter email addresses separated by commas..."
                rows={3}
                className="w-full bg-white border border-black/20 rounded-xl px-4 py-3 pl-10 text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-none"
              />
            </div>
            <p className="text-xs text-black/50 mt-1">
              You can add members later from the group settings
            </p>
          </div>

          <ModalFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!formData.name.trim() || isSubmitting}
              className="flex items-center space-x-2"
            >
              <Smile className="w-4 h-4" />
              <span>{isSubmitting ? "Creating..." : "Create Group"}</span>
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
