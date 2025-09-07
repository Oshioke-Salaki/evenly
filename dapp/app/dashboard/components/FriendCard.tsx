import { formatI129Balance } from "@/lib/utils";
import { Copy, Check } from "lucide-react";
import { useState } from "react";

function FriendCard({
  friend,
}: {
  friend: {
    username: string;
    address: string;
    balance: { mag: bigint; sign: boolean };
  };
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(friend.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy address: ", err);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="bg-white rounded-xl p-4 border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200">
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center text-white text-lg font-bold">
          {friend.username.charAt(0).toUpperCase()}
        </div>

        {/* User Info */}
        <div className="flex-1">
          <h3 className="font-semibold text-black capitalize">
            {friend.username}
          </h3>
          <div className="flex items-center space-x-2">
            <p className="text-sm text-gray-500 font-mono">
              {formatAddress(friend.address)}
            </p>
            <button
              onClick={handleCopyAddress}
              className="p-1 hover:bg-gray-100 rounded transition-colors duration-200"
              title="Copy address"
            >
              {copied ? (
                <Check className="w-3 h-3 text-green-600" />
              ) : (
                <Copy className="w-3 h-3 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        {/* Balance */}
        <div className="text-right">
          <p
            className={`text-sm font-semibold ${
              !friend.balance?.sign ? "text-red-600" : "text-black"
            }`}
          >
            {!friend.balance?.mag ? (
              <span className="text-green-400">All clear</span>
            ) : friend.balance?.sign ? (
              "Is Owed "
            ) : (
              "Owes "
            )}
            {friend.balance?.mag ? formatI129Balance(friend.balance) : ""}
          </p>
          <p className="text-xs text-gray-500">Balance</p>
        </div>
      </div>
    </div>
  );
}

export default FriendCard;
