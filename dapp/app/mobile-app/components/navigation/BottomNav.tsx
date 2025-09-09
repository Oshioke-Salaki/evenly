"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, Users, CreditCard, Settings } from "lucide-react";

interface BottomNavProps {
  variant?: "bottom" | "sidebar";
}

export function BottomNav({ variant = "bottom" }: BottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    {
      id: "home",
      label: "Home",
      icon: Home,
      path: "/mobile-app",
    },
    {
      id: "groups",
      label: "Groups",
      icon: Users,
      path: "/mobile-app/groups",
    },
    {
      id: "transactions",
      label: "Transactions",
      icon: CreditCard,
      path: "/mobile-app/transactions",
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      path: "/mobile-app/settings",
    },
  ];

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  if (variant === "sidebar") {
    return (
      <nav className="space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-lg transition-colors ${
                isActive
                  ? "text-[#B3DE01] bg-green-50 border-r-2 border-[#B3DE01]"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-50">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`flex flex-col items-center space-y-1 py-2 px-3 rounded-lg transition-colors ${
                isActive
                  ? "text-[#B3DE01] bg-green-50"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
