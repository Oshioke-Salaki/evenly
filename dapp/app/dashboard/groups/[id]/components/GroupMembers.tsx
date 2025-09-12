import { EVENLY_ABI } from "@/abi/evenly_abi";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { EVENLY_CA, formatStarknetAddress } from "@/lib/utils";
import { useEffect, useState } from "react";
import { shortString } from "starknet";
import MemberCardBasic from "./MemberCardBasic";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

type Member = {
  username: string;
  address: string;
};

function GroupMembers({ group_id }: { group_id: number }) {
  const router = useRouter();
  const [groupMembersData, setGroupMembersData] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const {
    data: group_members_addresses,
    refetch: refetch_group_members_addresses,
  } = useContractRead(
    EVENLY_CA,
    EVENLY_ABI,
    "get_group_members",
    group_id ? [group_id] : undefined
  );

  // Fetch members and their balances
  const fetchMembers = async () => {
    if (!group_members_addresses || group_members_addresses.length === 0)
      return;

    setIsLoading(true);

    try {
      // Fetch usernames in parallel
      const memberResults = await Promise.all(
        group_members_addresses.map(async (address: string) => {
          const username = await readContractRaw("get_username_by_address", [
            address,
          ]);
          return {
            username: shortString.decodeShortString(username as string),
            address: formatStarknetAddress(address),
          };
        })
      );

      setGroupMembersData(memberResults);
      console.log(memberResults, "fdss");
    } catch (err) {
      console.error("❌ Error in fetchMembers:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [group_members_addresses, group_id]);

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Group Members</h3>

        <button
          onClick={() => router.push(`/dashboard/groups/${group_id}/members`)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <span className="text-sm font-medium">View All</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex justify-between gap-x-3">
        {isLoading ? (
          <>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-xl flex flex-1 px-3 py-2 border border-gray-100 gap-x-2">
                  <div className="w-14 h-14 rounded-full flex justify-center items-center">
                    <div className="w-10 h-10 bg-gray-200 rounded-full" />
                  </div>
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-1/3 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="h-5 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
            ))}
          </>
        ) : (
          groupMembersData
            .slice(0, 3)
            .map((member: any, id) => (
              <MemberCardBasic member={member} key={id} />
            ))
        )}
      </div>

      {groupMembersData.length > 3 && (
        <div className="mt-3 pt-2 border-t border-gray-100">
          <button
            onClick={() => router.push(`/dashboard/groups/${group_id}/members`)}
            className="w-full text-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            +{groupMembersData.length - 3} more friends
          </button>
        </div>
      )}
    </div>
  );
}

export default GroupMembers;
