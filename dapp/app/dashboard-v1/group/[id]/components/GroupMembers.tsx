import FriendCard from "@/app/dashboard-v1/components/FriendCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, UserPlus } from "lucide-react";

function GroupMembers({
  groupMembersData,
  setIsAddFriendModalOpen,
  setIsViewFriendsModalOpen,
  balances,
}: {
  groupMembersData: any;
  setIsAddFriendModalOpen: (val: boolean) => void;
  setIsViewFriendsModalOpen: (val: boolean) => void;
  balances: Record<string, { mag: bigint; sign: boolean }>;
}) {
  return (
    <div>
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-black">Group Members</h2>
          <Button
            variant="outline"
            size="sm"
            className="border-gray-300 hover:bg-gray-50"
            onClick={() => setIsAddFriendModalOpen(true)}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </div>

        <div className="space-y-3">
          {groupMembersData.slice(0, 3).map((friend: any, i: number) => (
            <FriendCard
              key={i}
              friend={{
                ...friend,
                balance: balances[friend.address],
              }}
            />
          ))}
        </div>

        <Button
          variant="ghost"
          className="w-full mt-4 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          onClick={() => setIsViewFriendsModalOpen(true)}
        >
          View All Members
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}

export default GroupMembers;
