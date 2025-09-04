import React from "react";

function FriendCard({ friend }: { friend: any }) {
  return (
    <div key={friend.id} className="financial-card p-4">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gray-50 border border-gray-200 rounded-full flex items-center justify-center text-xl">
          {friend.avatar}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-black">{friend.username}</h3>
          <p className="text-xs text-black/60 font-mono">
            {friend.walletAddress.slice(0, 6)}...
            {friend.walletAddress.slice(-4)}
          </p>
        </div>
      </div>
    </div>
  );
}

export default FriendCard;
