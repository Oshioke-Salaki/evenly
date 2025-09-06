import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { BROKE_TOGETHER_CA } from "@/lib/utils";
import { useReadContract } from "@starknet-react/core";
import { Abi, Contract, RpcProvider } from "starknet";

export function useContractRead(
  address: `0x${string}`,
  abi: Abi,
  functionName: string,
  args: any[] = []
) {
  const { data, refetch, isError, isLoading, error, isFetching } =
    useReadContract({
      abi,
      functionName: functionName,
      address: address,
      args: args,
      refetchInterval: 90000,
    });

  return {
    data,
    refetch,
    isError,
    isLoading,
    error,
    isFetching,
  };
}

export async function readContractRaw(
  functionName: string,
  args: unknown[] = []
): Promise<unknown> {
  const provider = new RpcProvider({
    nodeUrl: "https://starknet-sepolia.public.blastapi.io",
  });

  // Instantiate contract
  const contract = new Contract(
    BROKE_TOGETHER_ABI,
    BROKE_TOGETHER_CA,
    provider
  );

  // Dynamically call the function
  if (typeof contract[functionName] !== "function") {
    throw new Error(
      `Function '${functionName}' does not exist on the contract.`
    );
  }

  const result = await contract[functionName](...args);
  return result;
}
