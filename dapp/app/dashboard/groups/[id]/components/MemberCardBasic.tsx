import { Check, Copy } from "lucide-react";
import { useClipboard } from "@/hooks/useClipboard";
import { normalizeAddress } from "@/lib/utils";

function MemberCardBasic({ member }: { member: any }) {
  const { copied, copyToClipboard } = useClipboard();
  const formatAddress = (address: string) => {
    if (!address) return "Not connected";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };
  return (
    <div className="flex gap-x-1 py-2 px-3 rounded-xl flex-1 bg-gray-50 hover:bg-gray-100 transition-colors">
      <div className="w-14 h-14 rounded-full flex justify-center items-center">
        {/* <User className="text-white" /> */}
        <img src="/user-avatar.svg" className="w-10 h-10" alt="" />
      </div>
      <div>
        <h4 className="capitalize text-base">{member?.username}</h4>
        <div className="flex gap-x-1 items-center">
          <p className="text-xs">{formatAddress(member?.address)}</p>
          <button
            onClick={() =>
              copyToClipboard(
                normalizeAddress(member?.address),
                "wallet address"
              )
            }
            className="p-1 rounded-lg hover:bg-gray-200 transition-colors"
          >
            {copied ? (
              <Check className="w-3 h-3 text-green-600" />
            ) : (
              <Copy className="w-3 h-3 text-gray-600" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MemberCardBasic;
