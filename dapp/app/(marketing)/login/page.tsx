"use client";

import { useState } from "react";
import Link from "next/link";
import { Section } from "../landing/components/Section";
import { useRouter } from "next/navigation";
import { useProfile } from "@/stores/profileStore";
import {
  validateLoginForm,
  type LoginFormData,
  getErrorMessage,
  getUsernameByAddress,
} from "@/lib/utils";
import toast from "react-hot-toast";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { hasUsernameSetup } from "@/lib/username-utils";
import { cairo, shortString } from "starknet";

export default function LoginPage() {
  const router = useRouter();

  const { setUser, setAddress, setAccessToken, setUsername } = useProfile();

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const validation = validateLoginForm(formData);
    setErrors(validation.errors);
    return validation.success;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validateForm()) return;

    setIsLoading(true);

    try {

      // inititate login
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUser({
          user_id: result.user.user_id,
          email: result.user.email,
          wallet_address: result.user.wallet_address,
        });

        setAddress(result.user.wallet_address);
        setAccessToken(result.user.access_token);

        // check if username exists

        const foundUsername = await getUsernameByAddress(
          result.user.wallet_address
        );

        if (Number(foundUsername) !== 0) {
          setUsername(shortString.decodeShortString(foundUsername));
          router.push("/dashboard");
          toast.success("Login successful! Redirecting to dashboard...");
        } else {
          toast.success("Login successful! Setting up your profile...");

          router.push("/username-setup");
        }

      } else {
        const errorMessage =
          result.error || result.message || "Login failed. Please try again.";
        setErrors({ general: errorMessage });
        toast.error(errorMessage);
      }
    } catch (err) {
      const errorMessage = getErrorMessage(
        err,
        "Invalid email or password. Please try again."
      );
      setErrors({ general: errorMessage });
      toast.error(errorMessage);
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
              <div className="flex items-center space-x-1 flex-shrink-0">
                <span className="text-2xl">💰</span>
                <h1 className="text-xl font-bold text-black">
                  Broke
                  <span className="text-primary text-bounce">Together</span>
                </h1>
              </div>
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

            {/* Error Messages */}
            {errors.general && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-600 text-sm font-medium">
                  {errors.general}
                </p>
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
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className={`w-full pl-10 pr-4 py-3 text-base border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 font-sans ${
                      errors.email
                        ? "border-blue-300 bg-blue-50"
                        : "border-gray-300"
                    }`}
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-blue-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium  mb-2 font-sans"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className={`w-full pl-10 pr-12 py-3 text-base border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 font-sans ${
                      errors.password
                        ? "border-blue-300 bg-blue-50"
                        : "border-gray-300"
                    }`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-blue-600">
                    {errors.password}
                  </p>
                )}
              </div>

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
