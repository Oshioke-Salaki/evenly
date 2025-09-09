"use client";

import { User, ArrowLeft } from "lucide-react";
import { useProfile } from "@/stores/profileStore";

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
  showBack = false
}: AppHeaderProps) {
  const { user } = useProfile();

  return (
    <header className="w-full sticky top-0 z-50   border-b border-gray-100 px-8 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">

          {showBack && (
            <button
              onClick={onBack}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-50 transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="w-6 h-6 text-gray-800" />
            </button>
          )}
          <h1 className="text-xl font-black lg:text-lg font-medium text-gray-900">{title}</h1>
        </div>

        <div className="flex items-center">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="p-3 rounded-xl hover:bg-gray-50 transition-colors"
              aria-label="User menu"
            >
              <User className="w-7 h-7 text-gray-800" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
