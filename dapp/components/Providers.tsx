"use client";
import React, { useCallback } from "react";

import { sepolia, mainnet, Chain } from "@starknet-react/chains";
import { StarknetConfig, voyager, jsonRpcProvider } from "@starknet-react/core";

export function StarknetProvider({ children }: { children: React.ReactNode }) {
  const rpc = useCallback((chain: Chain) => {
    return {
      nodeUrl: "https://starknet-sepolia.public.blastapi.io",
    };
  }, []);

  const provider = jsonRpcProvider({ rpc });

  return (
    <StarknetConfig
      chains={[mainnet, sepolia]}
      provider={provider}
      explorer={voyager}
    >
      {children}
    </StarknetConfig>
  );
}
