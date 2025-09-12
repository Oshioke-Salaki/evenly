"use client";

import { useEffect, useState } from "react";
import { PrimaryButton, SecondaryButton } from "./Shared";
import { Section } from "./Section";
import { Users, CreditCard, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/stores/profileStore";

export function Hero() {
  const { address } = useProfile();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <Section className="pt-[150px] pb-20 bg-white">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        {/* Left Content */}
        <div
          className={`transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h1 className="text-5xl font-bold text-black mb-5 leading-tight">
            We might be broke, but at least we're{" "}
            <span className="text-primary text-bounce">together</span>.
          </h1>

          <p className="text-xl text-gray-600 mb-6 leading-relaxed max-w-lg font-modern">
            Split group bills without stress. Create a group, add bills, clear
            your share in one go.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-8 max-w-lg">
            <p className="text-blue-800 font-semibold text-sm font-playful">
              💡 <strong>Ready to stop the bill-splitting drama?</strong> Join
              thousands who've made group expenses effortless.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <PrimaryButton
              size="md"
              onClick={() => router.push(address ? "/dashboard" : "/signup")}
            >
              {address ? "Launch app" : "Get started for free"}
            </PrimaryButton>
            <SecondaryButton
              size="md"
              onClick={() => scrollToSection("how-it-works")}
            >
              See how it works
            </SecondaryButton>
          </div>
        </div>

        {/* Right Visual - Pinterest-style card cluster */}
        <div
          className={`transition-all duration-700 delay-200 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="relative">
            {/* Main card */}
            <div className="bg-white border-2 border-gray-200 rounded-3xl p-8 shadow-lg pinterest-card relative z-10">
              <div className="text-center">
                <div className="gap-x-1 flex items-center justify-center mx-auto mb-6">
                  {/* <DollarSign className="w-10 h-10 text-white" /> */}
                  <img src="/friends.svg" className="w-[75%]" alt="" />
                </div>

                <h3 className="text-2xl font-bold text-black mb-4">
                  Split Bills Easily
                </h3>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg mx-auto flex items-center justify-center mb-2">
                      <span className="text-primary text-sm font-bold">+</span>
                    </div>
                    <p className="text-xs text-gray-600 font-medium font-playful">
                      Add
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg mx-auto flex items-center justify-center mb-2">
                      <span className="text-primary text-sm font-bold">÷</span>
                    </div>
                    <p className="text-xs text-gray-600 font-medium font-playful">
                      Split
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg mx-auto flex items-center justify-center mb-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                    </div>
                    <p className="text-xs text-gray-600 font-medium font-playful">
                      Pay
                    </p>
                  </div>
                </div>

                <p className="text-gray-500 font-medium text-sm font-creative">
                  Simple • Fast • Fair
                </p>
              </div>
            </div>

            {/* Floating cards with Pinterest-style asymmetry */}
            <div className="absolute -top-6 -right-6 bg-white border-2 border-gray-200 rounded-2xl p-4 shadow-lg pinterest-card z-20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-black font-playful">
                    4 Friends
                  </p>
                  <p className="text-xs text-gray-500 font-modern">
                    Weekend Trip
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -left-4 bg-white border-2 border-gray-200 rounded-2xl p-4 shadow-lg pinterest-card z-20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-black font-playful">
                    $127.50
                  </p>
                  <p className="text-xs text-gray-500 font-modern">
                    Your share
                  </p>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute top-1/2 -left-8 w-16 h-16 bg-primary/5 rounded-full blur-xl"></div>
            <div className="absolute -top-8 right-1/4 w-12 h-12 bg-primary/10 rounded-full blur-lg"></div>
          </div>
        </div>
      </div>
    </Section>
  );
}
