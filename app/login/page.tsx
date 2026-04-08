"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import Image from "next/image";
import { getSession, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { Loader2, Mail, Lock, Eye, EyeOff, CheckCircle2, XCircle, Sparkles, Shield } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const registered = searchParams.get("registered");
  const verified = searchParams.get("verified");
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  const [fieldErrors, setFieldErrors] = useState({
    email: "",
    password: "",
  });

  const validateField = (name: string, value: string) => {
    switch (name) {
      case "email":
        if (!value) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Invalid email address";
        return "";
      
      case "password":
        if (!value) return "Password is required";
        return "";
      
      default:
        return "";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === "email") {
      setEmail(value);
      if (touched.email) {
        setFieldErrors(prev => ({ ...prev, email: validateField("email", value) }));
      }
    } else if (name === "password") {
      setPassword(value);
      if (touched.password) {
        setFieldErrors(prev => ({ ...prev, password: validateField("password", value) }));
      }
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    if (name === "email") {
      setFieldErrors(prev => ({ ...prev, email: validateField("email", value) }));
    } else if (name === "password") {
      setFieldErrors(prev => ({ ...prev, password: validateField("password", value) }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    // Mark all as touched
    setTouched({ email: true, password: true });

    // Validate
    const errors = {
      email: validateField("email", email),
      password: validateField("password", password),
    };

    setFieldErrors(errors);

    if (errors.email || errors.password) {
      return;
    }

    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        const session = await getSession();

        // Admins should always land on the admin dashboard
        if (session?.user?.role === "admin") {
          router.push("/admin");
        } else {
          const safeCallbackUrl = callbackUrl.startsWith("/admin") ? "/" : callbackUrl;
          router.push(safeCallbackUrl);
        }

        router.refresh();
      }
    } catch (error) {
      setError("An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 pb-20">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left side - Branding */}
            <div className="hidden lg:flex flex-col justify-center space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                  <Shield className="h-4 w-4" />
                  Secure Login
                </div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-green-600 bg-clip-text text-transparent">
                  Welcome Back!
                </h1>
                <p className="text-xl text-muted-foreground">
                  Continue your learning journey and unlock your potential with our comprehensive training platform.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { icon: CheckCircle2, text: "Access all your courses" },
                  { icon: CheckCircle2, text: "Track your progress" },
                  { icon: CheckCircle2, text: "Earn certificates" },
                  { icon: CheckCircle2, text: "Join the community" },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg">
                      <item.icon className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-lg">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/tc.jpg"
                  alt="Learning platform"
                  width={1200}
                  height={512}
                  className="w-full h-64 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
            </div>

            {/* Right side - Form */}
            <div className="w-full">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-8 lg:p-10">
                <div className="space-y-6">
                  <div className="text-center lg:text-left">
                    <h2 className="text-3xl font-bold">Sign In</h2>
                    <p className="text-muted-foreground mt-2">
                      Enter your credentials to access your account
                    </p>
                  </div>

                  {/* Success Messages */}
                  {registered && (
                    <div className="p-4 rounded-lg bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800 flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-green-600 dark:text-green-400">
                        Account created successfully! Please sign in.
                      </p>
                    </div>
                  )}

                  {verified && (
                    <div className="p-4 rounded-lg bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800 flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-green-600 dark:text-green-400">
                        Email verified successfully! You can now sign in.
                      </p>
                    </div>
                  )}

                  {/* Error Message */}
                  {error && (
                    <div className="p-4 rounded-lg bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-800 flex items-start gap-3">
                      <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-600 dark:text-red-400">
                        {error}
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email Field */}
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="name@cardinaltorch.com"
                          className={`pl-10 h-12 ${
                            touched.email && fieldErrors.email
                              ? "border-red-500 focus-visible:ring-red-500"
                              : touched.email && !fieldErrors.email && email
                              ? "border-green-500 focus-visible:ring-green-500"
                              : ""
                          }`}
                        />
                        {touched.email && !fieldErrors.email && email && (
                          <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-green-500" />
                        )}
                      </div>
                      {touched.email && fieldErrors.email && (
                        <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                          <XCircle className="h-3.5 w-3.5" />
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Password Field */}
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="Enter your password"
                          className={`pl-10 pr-10 h-12 ${
                            touched.password && fieldErrors.password
                              ? "border-red-500 focus-visible:ring-red-500"
                              : touched.password && !fieldErrors.password && password
                              ? "border-green-500 focus-visible:ring-green-500"
                              : ""
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {touched.password && fieldErrors.password && (
                        <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                          <XCircle className="h-3.5 w-3.5" />
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="remember"
                          checked={rememberMe}
                          onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                        />
                        <label
                          htmlFor="remember"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Remember me
                        </label>
                      </div>
                      <Link
                        href="/forgot-password"
                        className="text-sm text-primary hover:underline font-medium"
                      >
                        Forgot password?
                      </Link>
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-12 text-base font-semibold"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        "Sign In"
                      )}
                    </Button>
                  </form>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200 dark:border-gray-700" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white dark:bg-gray-900 text-muted-foreground">
                        Don&apos;t have an account?
                      </span>
                    </div>
                  </div>

                  <Button variant="outline" size="lg" className="w-full h-12" asChild>
                    <Link href="/signup">
                      Create Account
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}