"use client";

import { useState } from "react";
import Link from "next/link";
import { Section } from "../landing/components/Section";
import useCavos from "@/hooks/useCavos";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { cavosAuth } = useCavos();
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // TODO: Implement actual authentication logic
    try {
      const result = await cavosAuth.signIn(
        "user1@example.com",
        "Sassword123",
        process.env.NEXT_PUBLIC_CAVOS_ORG_SECRET!
      );

      setUser({
        user_id: result.data.user_id,
        email: result.data.email,
        wallet_address: result.data.wallet.address,
      });

      // Store new tokens
      localStorage.setItem("accessToken", result.data.authData.access_token);
      localStorage.setItem("refreshToken", result.data.authData.refresh_token);

      if (result.success) {
        router.push("/dashboard");
      }

      return result;
    } catch (err) {
      setError("Invalid email or password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-2 h-2 bg-primary rounded-full animate-bounce delay-300"></div>
        <div className="absolute top-40 right-20 w-3 h-3 bg-accent rounded-full animate-bounce delay-700"></div>
        <div className="absolute bottom-40 left-20 w-2 h-2 bg-primary rounded-full animate-bounce delay-1000"></div>
        <div className="absolute bottom-20 right-10 w-3 h-3 bg-accent rounded-full animate-bounce delay-500"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 bg-white/95 backdrop-blur-md border-b border-gray-200/50">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-200">
                <span className="text-white font-bold text-sm">B</span>
              </div>
              <h1 className="text-xl font-bold text-black">
                Broke<span className="text-primary">Together</span>
              </h1>
            </Link>
          </div>
        </div>
      </header>

      {/* Login Form */}
      <Section className="relative z-10 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-full max-w-lg">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20 relative overflow-hidden">
            {/* Header */}
            <div className="relative z-10 text-center mb-8">
              <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-background to-accent bg-clip-text text-transparent">
                Welcome Back
              </h2>
              <p className="text-gray-600 font-sans text-lg">
                Ready to manage your finances{" "}
                <span className="text-primary font-medium">together</span>?
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium  mb-2 font-sans"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 font-sans"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium  mb-2 font-sans"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 font-sans"
                  placeholder="Enter your password"
                />
              </div>

              {/* <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-gray-600 font-sans">
                    Remember me
                  </span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-primary hover:text-accent transition-colors duration-200 font-sans"
                >
                  Forgot password?
                </Link>
              </div> */}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary text-white py-3 px-6 text-base rounded-lg font-medium hover:bg-primary/90 focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-sans"
              >
                {isLoading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 text-center">
              <p className="text-gray-600 font-sans">
                Don't have an account?{" "}
                <Link
                  href="/signup"
                  className="text-primary hover:text-accent transition-colors duration-200 font-medium"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
