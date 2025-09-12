"use client";

import { SectionTitle, SectionSubtext, Eyebrow, PrimaryButton } from "./Shared";
import { Section } from "./Section";
import { Users, Receipt, CreditCard } from "lucide-react";
import { useProfile } from "@/stores/profileStore";
import { useRouter } from "next/navigation";

const steps = [
  {
    number: "01",
    title: "Create a group",
    description:
      "Start a group for your trip, dinner, or event. Invite friends via username or address",
    icon: Users,
    color: "bg-blue-50 border-blue-200",
    cta: "Invite friends in 30 seconds",
  },
  {
    number: "02",
    title: "Add bills (equal split)",
    description:
      "Upload receipts or enter amounts. We automatically split everything evenly.",
    icon: Receipt,
    color: "bg-gray-50 border-gray-200",
    cta: "No more calculator needed",
  },
  {
    number: "03",
    title: "Clear your share",
    description:
      "Pay your portion in one transaction. No partial payments, no hassle.",
    icon: CreditCard,
    color: "bg-blue-50 border-blue-200",
    cta: "One click, all settled",
  },
];

export function HowItWorks() {
  const router = useRouter();
  const { address } = useProfile();
  return (
    <Section id="how-it-works" className="bg-white">
      <div className="text-center mb-20">
        <Eyebrow className="mb-4">How It Works</Eyebrow>
        <SectionTitle>
          Three steps to <span className="text-primary">financial peace</span>
        </SectionTitle>
        <SectionSubtext className="max-w-2xl mx-auto">
          No more spreadsheets, no more IOUs, no more awkward Venmo requests.
        </SectionSubtext>

        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 max-w-2xl mx-auto mt-8">
          <p className="text-gray-700 font-medium font-playful">
            ⚡ <strong>From chaos to clarity in 3 simple steps.</strong> Your
            friends will thank you.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Desktop Timeline */}
        <div className="hidden lg:block">
          <div className="grid grid-cols-3 gap-8 mb-16">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div key={index} className="relative">
                  {/* Connection line */}
                  {index < steps.length - 1 && (
                    <div className="absolute top-16 left-full w-full h-0.5 bg-gray-200 transform translate-x-4 -translate-y-1/2 z-0" />
                  )}

                  <div className="text-center relative z-10">
                    {/* Step card */}
                    <div
                      className={`bg-white border-2 ${step.color} rounded-3xl p-8 pinterest-card mb-6`}
                    >
                      <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-secondary/20 transition-colors duration-300">
                        <IconComponent className="w-8 h-8 text-secondary group-hover:text-secondary-dark transition-colors duration-300" />
                      </div>

                      <div className="inline-flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full text-sm font-bold mb-4 group-hover:bg-secondary-dark transition-colors duration-300">
                        {step.number}
                      </div>

                      <h3 className="text-xl font-bold text-black mb-3">
                        {step.title}
                      </h3>

                      <p className="text-gray-600 leading-relaxed text-sm mb-4 font-modern">
                        {step.description}
                      </p>

                      {/* CTA phrase */}
                      <div className="bg-gray-100 rounded-lg p-2">
                        <p className="text-xs font-semibold text-gray-700 font-playful">
                          {step.cta}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="lg:hidden space-y-6 mb-12">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div key={index} className="relative">
                <div
                  className={`bg-white border-2 ${step.color} rounded-3xl p-6 pinterest-card`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center group-hover:bg-secondary/20 transition-colors duration-300">
                        <IconComponent className="w-6 h-6 text-secondary group-hover:text-secondary-dark transition-colors duration-300" />
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-xs font-bold group-hover:bg-secondary-dark transition-colors duration-300">
                          {step.number}
                        </div>
                        <h3 className="text-lg font-bold text-black">
                          {step.title}
                        </h3>
                      </div>

                      <p className="text-gray-600 leading-relaxed mb-3 font-modern">
                        {step.description}
                      </p>

                      {/* CTA phrase */}
                      <div className="bg-gray-100 rounded-lg p-2">
                        <p className="text-xs font-semibold text-gray-700 font-playful">
                          {step.cta}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        {address && (
          <div className="text-center">
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 max-w-md mx-auto mb-8">
              <p className="text-primary font-semibold text-sm mb-4 font-playful">
                🚀 <strong>Ready to make bill-splitting effortless?</strong>
              </p>
              <p className="text-gray-600 text-sm font-modern">
                Join thousands of groups already using evenly
              </p>
            </div>

            <PrimaryButton size="lg" onClick={() => router.push("/dashboard")}>
              Start Your First Group
            </PrimaryButton>
          </div>
        )}
      </div>
    </Section>
  );
}
