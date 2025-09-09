"use client";

import { BottomNav } from "./components/navigation/BottomNav";

export default function MobileAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex flex-col lg:flex-row">
        {/* Sidebar for desktop - hidden on mobile */}
        <div className="hidden lg:block w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-6">
            <h2 className="text-2xl font-black text-gray-900 mb-8">PayPals</h2>
            <BottomNav variant="sidebar" />
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 lg:flex lg:justify-center">
          <div className="w-full ">
            {children}
          </div>
        </div>

        {/* Bottom nav for mobile - hidden on desktop */}
        <div className="lg:hidden">
          <BottomNav variant="bottom" />
        </div>
      </div>
    </div>
  );
}
