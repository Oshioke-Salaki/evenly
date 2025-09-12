import { Header } from "./components/landing-ui/Header";
import { Hero } from "./components/landing-ui/Hero";
import { WhatWeDo } from "./components/landing-ui/WhatWeDo";
import { HowItWorks } from "./components/landing-ui/HowItWorks";
import { Footer } from "./components/landing-ui/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      <main>
        <Hero />
        <WhatWeDo />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}
