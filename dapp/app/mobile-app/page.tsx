"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/stores/profileStore";
import MobileAppHome from "./pages/home";

export default function MobileApp() {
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
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return <MobileAppHome />;
}
