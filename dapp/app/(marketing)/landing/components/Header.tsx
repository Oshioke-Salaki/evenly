"use client";

import { useState, useEffect } from "react";
import { PrimaryButton } from "./Shared";
import { useRouter } from "next/navigation";
import { useProfile } from "@/stores/profileStore";
import Link from "next/link";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  const { user } = useProfile();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-1 flex-shrink-0">
            <span className="text-2xl">💰</span>
            <h1 className="text-xl font-bold text-black">
              Broke<span className="text-primary text-bounce">Together</span>
            </h1>
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => scrollToSection("what-we-do")}
              className="text-gray-700 hover:text-primary transition-colors duration-200 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-2 py-1 font-modern"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection("how-it-works")}
              className="text-gray-700 hover:text-primary transition-colors duration-200 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-2 py-1 font-modern"
            >
              How It Works
            </button>
          </nav>

          {!user ? (
            <div className="flex items-center space-x-4">
              <a
                href="/login"
                className="text-gray-700 hover:text-primary transition-colors duration-200 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-3 py-2 font-sans"
              >
                Login
              </a>
              <PrimaryButton
                onClick={() => {
                  router.push("/signup");
                }}
                size="sm"
                aria-label="Connect your wallet to get started"
              >
                Get Started
              </PrimaryButton>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="text-gray-700 hover:text-primary transition-colors duration-200 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-3 py-2 font-sans"
              >
                Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
