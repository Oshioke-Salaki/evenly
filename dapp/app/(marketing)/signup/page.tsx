"use client";

import { useState } from "react";
import Link from "next/link";
import { Section } from "../landing/components/Section";
import useCavos from "@/hooks/useCavos";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const { cavosAuth } = useCavos();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [signupStep, setSignupStep] = useState<"form" | "creating" | "success">(
    "form"
  );
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password =
        "Password must contain at least one uppercase letter";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    try {
      e.preventDefault();
      console.log("clicked");

      if (!validateForm()) return;

      setIsSigningUp(true);
      setSignupStep("creating");
      const result = await cavosAuth.signUp(
        "user1@example.com",
        "Sassword123",
        process.env.NEXT_PUBLIC_CAVOS_ORG_SECRET!
      );
      console.log(result);
      console.log("Access token:", result.data.authData.accessToken);

      localStorage.setItem("accessToken", result.data.authData.accessToken);
      localStorage.setItem("refreshToken", result.data.authData.refreshToken);

      // ✅ Redirect if signup was successful
      if (result.success) {
        router.push("/login");
      }

      return result;
    } catch (err) {
      console.log(err);
    } finally {
      setIsSigningUp(false);
      setFormData({ email: "", password: "", confirmPassword: "" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10 relative overflow-hidden">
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
      <Section className="relative z-[100] flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-full max-w-lg">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20 relative overflow-hidden">
            {/* Header */}
            <div className="relative z-10 text-center mb-8">
              <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-background to-accent bg-clip-text text-transparent">
                Create Account
              </h2>
              <p className="text-gray-600 font-sans text-lg">
                {signupStep === "form" &&
                  "Sign up to get started with BrokeTogether."}
                {signupStep === "creating" && "Creating your account..."}
                {signupStep === "success" && "Account created successfully!"}
              </p>
            </div>

            <div className="py-4">
              {signupStep === "form" && (
                <form onSubmit={handleSubmit} className="space-y-4 z-10">
                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black/40" />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        placeholder="Enter your email"
                        className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 ${
                          errors.email ? "border-red-500" : "border-black/20"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black/40" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            password: e.target.value,
                          }))
                        }
                        placeholder="Create a password"
                        className={`w-full pl-10 pr-12 py-3 bg-white border rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 ${
                          errors.password ? "border-red-500" : "border-black/20"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black/40 hover:text-black/60"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black/40" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value,
                          }))
                        }
                        placeholder="Confirm your password"
                        className={`w-full pl-10 pr-12 py-3 bg-white border rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 ${
                          errors.confirmPassword
                            ? "border-red-500"
                            : "border-black/20"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black/40 hover:text-black/60"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isSigningUp}
                    className="w-full"
                  >
                    {isSigningUp ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>

                  {signupStep === "form" && (
                    <div className="">
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                        <h4 className="font-medium text-black text-sm mb-2">
                          Powered by Cavos
                        </h4>
                        <p className="text-black/60 text-sm">
                          Cavos will create a Starknet account and bind it to
                          your email and password. You'll have full control over
                          your funds and can access them anytime.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Login Link */}
                  <div className="text-center mt-4">
                    <p className="text-sm text-black/60">
                      Already have an account?{" "}
                      <a
                        href="/login"
                        className="text-primary hover:text-accent transition-colors duration-200 font-medium"
                        onClick={() => {
                          router.push("/login");
                        }}
                      >
                        Sign in
                      </a>
                    </p>
                  </div>
                </form>
              )}

              {signupStep === "creating" && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  </div>
                  <h3 className="text-lg font-semibold text-black mb-2">
                    Creating your account...
                  </h3>
                </div>
              )}

              {signupStep === "success" && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-black mb-2">
                    Account Created!
                  </h3>
                </div>
              )}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
