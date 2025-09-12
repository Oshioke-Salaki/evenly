import { useState, useEffect } from "react";
import { EVENLY_ABI } from "@/abi/evenly_abi";
import { readContractRaw, useContractRead } from "./useBlockchain";
import { EVENLY_CA } from "@/lib/utils";

export function useUserGroups(walletAddress?: string) {
  const [groupsData, setGroupsData] = useState<unknown[]>([]);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);

  const {
    data: userGroups,
    refetch,
    isLoading,
    isFetching,
    isError,
    error: readError,
  } = useContractRead(EVENLY_CA, EVENLY_ABI, "get_user_groups", [
    walletAddress,
  ]);

  useEffect(() => {
    async function fetchGroups() {
      if (!userGroups || userGroups.length === 0) return;
      setIsLoadingGroups(true);
      try {
        const groupResults = await Promise.all(
          userGroups.map((groupId: number) =>
            readContractRaw("get_group", [groupId])
          )
        );
        setGroupsData(groupResults);
      } catch (err) {
        console.error("Error fetching groups:", err);
      } finally {
        setIsLoadingGroups(false);
      }
    }

    fetchGroups();
  }, [userGroups]);

  return {
    groupsData,
    refetchUserGroups: refetch,
    isLoadingUserGroups: isLoadingGroups,
    isFetchingUserGroups: isFetching,
    isError,
    readError,
  };
}
