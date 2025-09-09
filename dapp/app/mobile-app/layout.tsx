"use client";

import { useState, useEffect } from "react";
import { BottomNav } from "./components/navigation/BottomNav";

export default function MobileAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className={`flex ${isDesktop ? "lg:flex-row" : "flex-col"}`}>
        {/* Sidebar for desktop */}
        {isDesktop && (
          <div className="hidden lg:block w-64 bg-white border-r border-gray-200 min-h-screen">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-8">PayPals</h2>
              <BottomNav variant="sidebar" />
            </div>
          </div>
        )}

        {/* Main content */}
        <div className={`flex-1 ${isDesktop ? "lg:flex lg:justify-center" : ""}`}>
          <div className={`w-full ${isDesktop ? "" : ""}`}>
            {children}
          </div>
        </div>

        {/* Bottom nav for mobile */}
        {!isDesktop && <BottomNav variant="bottom" />}
      </div>
    </div>
  );
}
