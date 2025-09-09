"use client";

import { useState } from "react";
import { BottomSheet } from "../ui/BottomSheet";
import { Users, Smile } from "lucide-react";

interface CreateGroupBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateGroup?: (groupData: GroupData) => void;
}

interface GroupData {
  name: string;
  emoji: string;
  members: string;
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

export function CreateGroupBottomSheet({
  open,
  onOpenChange,
  onCreateGroup,
}: CreateGroupBottomSheetProps) {
  const [formData, setFormData] = useState({
    name: "",
    emoji: "🍕",
    members: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateGroup = () => {
    if (!formData.name.trim()) return;

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      onCreateGroup?.(formData);

      // Reset form
      setFormData({ name: "", emoji: "🍕", members: "" });
      setIsSubmitting(false);
      onOpenChange(false);
    }, 1000);
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Create Group"
      subtitle=""
      description="Set up a new expense sharing group with your friends."
      showHeader={true}
      showUpload={false}
      showStar={false}
    >
      <div className="space-y-6">
        {/* Group Name */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Group Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="e.g., Weekend Trip, Dinner Club..."
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            required
          />
        </div>

        {/* Emoji Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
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
                    ? "border-black bg-gray-100"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Members */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Invite Members (Optional)
          </label>
          <div className="relative">
            <Users className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <textarea
              value={formData.members}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, members: e.target.value }))
              }
              placeholder="Enter email addresses separated by commas..."
              rows={3}
              className="w-full px-4 py-3 pl-10 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all resize-none"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            You can add members later from the group settings
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            onClick={() => onOpenChange(false)}
            className="flex-1 px-6 py-3 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateGroup}
            disabled={!formData.name.trim() || isSubmitting}
            className="flex-1 px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <Smile className="w-4 h-4" />
            <span>{isSubmitting ? "Creating..." : "Create Group"}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
