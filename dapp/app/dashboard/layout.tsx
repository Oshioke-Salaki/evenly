"use client";

import React, { useEffect } from "react";
import { useProfile } from "@/stores/profileStore";
import { useRouter } from "next/navigation";

function Layout({ children }: { children: React.ReactNode }) {
  const { address, username, isLoading } = useProfile(); 
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!address || !username) {
        router.push("/login");
      }
    }
  }, [address, username, isLoading, router]);

  if (isLoading) {
    return null;
  }

  return <div>{children}</div>;
}

export default Layout;
