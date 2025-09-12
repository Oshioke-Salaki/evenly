"use client";

import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { Smile, Loader2 } from "lucide-react";
import { AppHeader } from "../components/navigation/AppHeader";
import useCavos from "@/hooks/useCavos";
import { BROKE_TOGETHER_CA } from "@/lib/utils";
import { byteArray } from "starknet";
import { useProfile } from "@/stores/profileStore";
import toast from "react-hot-toast";
import { useUserGroups } from "@/hooks/useUserGroups";

function CreateGroupPageContent() {
  const router = useRouter();
  const { address, accessToken, setAccessToken } = useProfile();
  const { refetchUserGroups } = useUserGroups(address);
  const { cavosAuth } = useCavos();

  const [formData, setFormData] = useState({
    name: "",
    emoji: "🍕",
    members: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!address || !accessToken) return;
    if (!formData.name.trim()) return;

    setIsSubmitting(true);

    try {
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

      if (result && result.txHash && result.accessToken) {
        setAccessToken(result.accessToken);
        await refetchUserGroups();
        toast.success("Group created successfully!");
        router.back();
      }
      if (result.error) {
        toast.error(result.error);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setFormData({ name: "", emoji: "🍕", members: "" });
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader title="Create Group" onBack={handleBack} />

      <main className="px-10 py-6 mx-4 lg:max-w-xl lg:mx-auto bg-white rounded-2xl lg:p-10 shadow-sm lg:mt-6">
        <div className="space-y-5">
          <div className="text-center">
            <p className="text-black/60 mt-2">
              Set up a new expense sharing group with your friends.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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
                className="w-full bg-white border border-black/20 rounded-xl px-4 py-2 lg:py-3 text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent transition-all duration-200"
                required
              />
            </div>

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
                    className={`lg:w-12 w-10 h-10 lg:h-12 text-base lg:text-2xl rounded-xl border-2 transition-all duration-200 hover:scale-110 ${
                      formData.emoji === emoji
                        ? "border-[#B3DE01] bg-green-50"
                        : "border-black/20 hover:border-green-200"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* <div>
              <label className="block text-sm font-medium text-black mb-2">
                Invite Members (Optional)
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-3 w-4 h-4 text-black/40" />
                <textarea
                  value={formData.members}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      members: e.target.value,
                    }))
                  }
                  placeholder="Enter email addresses separated by commas..."
                  rows={3}
                  className="w-full bg-white border border-black/20 rounded-xl px-4 py-3 pl-10 text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-[#B3DE01] focus:border-transparent transition-all duration-200 resize-none"
                />
              </div>
              <p className="text-xs text-black/50 mt-1">
                You can add members later from the group settings
              </p>
            </div> */}

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 px-3 lg:px-6 py-3 border border-gray-200 rounded-xl text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors h-fit"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!formData.name.trim() || isSubmitting}
                className="flex-1 px-2 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm shrink-0"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Smile className="w-4 h-4 hidden lg:flex" />
                    <span>Create Group</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function CreateGroupPage() {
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
      <CreateGroupPageContent />
    </Suspense>
  );
}
