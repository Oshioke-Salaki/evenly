"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import SignupModal from "@/components/ConnectWalletModal";

export default function SignupDemo() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userAccount, setUserAccount] = useState<{ email: string } | null>(
    null
  );

  const handleSignup = (email: string, password: string) => {
    setUserAccount({ email });
    console.log(`User signed up with email: ${email}`);
  };

  const handleLogout = () => {
    setUserAccount(null);
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-black mb-8">
          Signup Modal Demo
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Demo Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-black">
              Account Creation
            </h2>

            {!userAccount ? (
              <div className="space-y-4">
                <p className="text-black/60">
                  Click the button below to open the signup modal and create
                  your account with email and password.
                </p>
                <Button onClick={() => setIsModalOpen(true)} size="lg">
                  Create Account
                </Button>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <h3 className="font-semibold text-black mb-2">
                  Account Created!
                </h3>
                <p className="text-black/60 mb-4">
                  Email:{" "}
                  <span className="font-medium">{userAccount.email}</span>
                </p>
                <div className="flex space-x-3">
                  <Button
                    onClick={() => setIsModalOpen(true)}
                    variant="outline"
                  >
                    Create Another
                  </Button>
                  <Button onClick={handleLogout} variant="outline">
                    Logout
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Features Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-black">Features</h2>

            <div className="space-y-4">
              <div className="bg-white border border-black/20 rounded-xl p-4">
                <h3 className="font-semibold text-black mb-2">
                  🎨 Pinterest Theme
                </h3>
                <p className="text-black/60 text-sm">
                  Uses our consistent red, white, and black color scheme
                  throughout the modal.
                </p>
              </div>

              <div className="bg-white border border-black/20 rounded-xl p-4">
                <h3 className="font-semibold text-black mb-2">
                  🔐 Email & Password
                </h3>
                <p className="text-black/60 text-sm">
                  Simple email and password signup with form validation and
                  password confirmation.
                </p>
              </div>

              <div className="bg-white border border-black/20 rounded-xl p-4">
                <h3 className="font-semibold text-black mb-2">
                  ⚡ Cavos Integration
                </h3>
                <p className="text-black/60 text-sm">
                  Cavos creates a Starknet account and binds it to your email
                  and password automatically.
                </p>
              </div>

              <div className="bg-white border border-black/20 rounded-xl p-4">
                <h3 className="font-semibold text-black mb-2">♿ Accessible</h3>
                <p className="text-black/60 text-sm">
                  Built with Radix UI for full keyboard navigation and screen
                  reader support.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cavos Integration Info */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-black mb-6">
            Powered by Cavos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white border border-black/20 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">🔐</div>
              <h3 className="font-semibold text-black">Secure Account</h3>
              <p className="text-black/60 text-sm">
                Your email and password create a secure Starknet account
              </p>
            </div>
            <div className="bg-white border border-black/20 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">⚡</div>
              <h3 className="font-semibold text-black">Instant Setup</h3>
              <p className="text-black/60 text-sm">
                No need to install wallets or manage private keys
              </p>
            </div>
            <div className="bg-white border border-black/20 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">🎯</div>
              <h3 className="font-semibold text-black">Full Control</h3>
              <p className="text-black/60 text-sm">
                You maintain full control over your funds and account
              </p>
            </div>
          </div>
        </div>

        {/* Integration Example */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-black mb-6">
            Integration Example
          </h2>
          <div className="bg-black/5 border border-black/20 rounded-xl p-6">
            <pre className="text-sm text-black/80 overflow-x-auto">
              {`import SignupModal from '@/components/ConnectWalletModal';

function MyComponent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const handleSignup = (email: string, password: string) => {
    console.log('User signed up with:', email);
    // Handle signup logic with Cavos
  };

  return (
    <>
      <Button onClick={() => setIsModalOpen(true)}>
        Create Account
      </Button>
      
      <SignupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSignup={handleSignup}
      />
    </>
  );
}`}
            </pre>
          </div>
        </div>
      </div>

      <SignupModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
