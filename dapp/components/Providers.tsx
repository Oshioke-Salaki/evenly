"use client";
import React, { useCallback } from "react";

import { mainnet, Chain } from "@starknet-react/chains";
import { StarknetConfig, voyager, jsonRpcProvider } from "@starknet-react/core";

export function StarknetProvider({ children }: { children: React.ReactNode }) {
  const rpc = useCallback((chain: Chain) => {
    return {
      nodeUrl: process.env.NEXT_PUBLIC_RPC_URL,
    };
  }, []);

  const provider = jsonRpcProvider({ rpc });

  return (
    <StarknetConfig chains={[mainnet]} provider={provider} explorer={voyager}>
      {children}
    </StarknetConfig>
  );
}
