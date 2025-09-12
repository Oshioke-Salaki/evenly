"use client";

import { SectionTitle, SectionSubtext, Eyebrow } from "./Shared";
import { Section } from "./Section";
import { Users, Zap, CreditCard, Eye } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Groups, not chaos",
    description:
      "Create groups for trips, dinners, parties. Keep everyone organized in one place.",
    color: "bg-blue-50 border-blue-100",
    cta: 'No more "who owes what" confusion!',
  },
  {
    icon: Zap,
    title: "Add bills in seconds",
    description:
      "Snap a photo or enter manually. We split it evenly across your group automatically.",
    color: "bg-gray-50 border-gray-100",
    cta: "Math done for you, instantly.",
  },
  {
    icon: CreditCard,
    title: "One-and-done payments",
    description:
      "Pay once, settle everything. No partial payments, no awkward reminders.",
    color: "bg-blue-50 border-blue-100",
    cta: "Say goodbye to awkward Venmo requests!",
  },
  {
    icon: Eye,
    title: "Always transparent",
    description:
      "Transparent on-chain receipts. Everyone sees exactly what was paid and when.",
    color: "bg-gray-50 border-gray-100",
    cta: "Trust built on transparency.",
  },
];

export function WhatWeDo() {
  return (
    <Section id="what-we-do" className="bg-gray-50">
      <div className="text-center mb-20">
        <Eyebrow className="mb-4">What We Do</Eyebrow>
        <SectionTitle className="mb-6">
          Splitting bills shouldn't be{" "}
          <span className="text-primary">this hard</span>
        </SectionTitle>
        <SectionSubtext className="max-w-2xl mx-auto">
          We handle the math, the reminders, and the awkward conversations. You
          handle the good times.
        </SectionSubtext>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 max-w-2xl mx-auto mt-8">
          <p className="text-gray-700 font-medium font-playful">
            🎯 <strong>Stop losing friends over $12.50.</strong> Start splitting
            bills like a pro.
          </p>
        </div>
      </div>

      {/* Pinterest-style masonry grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map((feature, index) => {
          const IconComponent = feature.icon;

          return (
            <div
              key={index}
              className={`group bg-white border-2 ${
                feature.color
              } rounded-3xl p-8 pinterest-card cursor-pointer relative ${
                index % 2 === 0 ? "lg:mt-8" : "lg:mb-8"
              }`}
            >
              {/* Pinterest-style corner accent */}
              <div className="absolute top-4 right-4 w-3 h-3 bg-secondary rounded-full opacity-60 group-hover:opacity-100 group-hover:scale-150 transition-all duration-300" />

              {/* Icon with Pinterest styling */}
              <div className="relative mb-6">
                <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 group-hover:bg-secondary/20">
                  <IconComponent size={28} className="text-secondary group-hover:text-secondary-dark" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-black mb-4 group-hover:text-primary transition-colors duration-300">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed group-hover:text-gray-800 transition-colors duration-300 mb-4 font-modern">
                {feature.description}
              </p>

              {/* CTA phrase */}
              <div className="bg-gray-100 rounded-xl p-3 mb-4">
                <p className="text-sm font-semibold text-gray-700 group-hover:text-primary transition-colors duration-300 font-playful">
                  {feature.cta}
                </p>
              </div>

              {/* Subtle bottom accent */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary/30 rounded-b-3xl group-hover:bg-secondary transition-colors duration-300" />
            </div>
          );
        })}
      </div>
    </Section>
  );
}
