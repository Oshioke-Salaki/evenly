function FriendCard({
  friend,
}: {
  friend: {
    username: string;
    address: string;
  };
}) {
  return (
    <div className="financial-card p-4">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-gray-50 border border-gray-200 rounded-full flex items-center justify-center">
          {/* {friend.avatar} */}
          <img src="/user-avatar.svg" className="h-9 w-9" alt="" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-black">{friend.username}</h3>
          <p className="text-xs text-black/60 font-mono">
            {friend.address.slice(0, 6)}...
            {friend.address.slice(-4)}
          </p>
        </div>
      </div>
    </div>
  );
}

export default FriendCard;
