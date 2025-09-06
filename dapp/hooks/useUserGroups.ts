import { useState, useEffect } from "react";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { readContractRaw, useContractRead } from "./useBlockchain";
import { BROKE_TOGETHER_CA } from "@/lib/utils";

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
  } = useContractRead(
    BROKE_TOGETHER_CA,
    BROKE_TOGETHER_ABI,
    "get_user_groups",
    [walletAddress]
  );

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
        console.log(groupResults);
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
    isLoadingUserGroups: isLoading || isLoadingGroups,
    isFetchingUserGroups: isFetching,
    isError,
    readError,
  };
}
