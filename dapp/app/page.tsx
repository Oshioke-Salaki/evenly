import { Header } from './(marketing)/landing/components/Header';
import { Hero } from './(marketing)/landing/components/Hero';
import { WhatWeDo } from './(marketing)/landing/components/WhatWeDo';
import { HowItWorks } from './(marketing)/landing/components/HowItWorks';
import { Footer } from './(marketing)/landing/components/Footer';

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
