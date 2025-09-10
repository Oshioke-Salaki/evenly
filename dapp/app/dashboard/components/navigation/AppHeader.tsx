"use client";

import { User, ArrowLeft } from "lucide-react";
import { useProfile } from "@/stores/profileStore";
import Link from "next/link";

interface AppHeaderProps {
  title?: string;
  onMenuClick?: () => void;
  onBack?: () => void;
  showBack?: boolean;
}

export function AppHeader({
  title = "PayPals",
  onMenuClick,
  onBack,
  showBack = false,
}: AppHeaderProps) {
  const { user } = useProfile();

  return (
    <header className="w-full sticky top-0 z-50  border-b border-gray-100 px-5 lg:px-8 p-2 lg:py-3 bg-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          {showBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl hover:bg-gray-50 transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-gray-800" />
            </button>
          )}
          <h1 className="text-base lg:text-base font-medium text-gray-900">
            {title}
          </h1>
        </div>

        <div className="flex items-center">
          {onMenuClick && (
            <Link
              href={"/dashboard/account"}
              className="p-3 rounded-xl hover:bg-gray-50 transition-colors"
              aria-label="User menu"
            >
              <User className="lg:w-5 w-3.5 h-3.5 lg:h-5 text-gray-800" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
