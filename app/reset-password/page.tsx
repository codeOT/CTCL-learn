"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, useEffect, Suspense } from "react";
import { ArrowLeft, Lock, CheckCircle } from "lucide-react";
import { toast } from "sonner";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<{
    score: number;
    label: string;
    color: string;
  }>({
    score: 0,
    label: "",
    color: "",
  });

  useEffect(() => {
    if (!token) {
      toast.error("Invalid reset link");
      router.push("/login");
    }
  }, [token, router]);

  useEffect(() => {
    if (password.length === 0) {
      setPasswordStrength({ score: 0, label: "", color: "" });
      return;
    }

    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z\d]/.test(password)) score++;

    const strength = [
      { score: 1, label: "Very Weak", color: "text-red-600" },
      { score: 2, label: "Weak", color: "text-orange-600" },
      { score: 3, label: "Fair", color: "text-yellow-600" },
      { score: 4, label: "Good", color: "text-blue-600" },
      { score: 5, label: "Strong", color: "text-green-600" },
    ][score - 1] || { score: 0, label: "", color: "" };

    setPasswordStrength(strength);
  }, [password]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setResetSuccess(true);
        toast.success("Password reset successfully!");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      } else {
        toast.error(data.error || "Failed to reset password");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <div className="bg-primary/5 py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-8 text-center">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Reset Password
          </h1>
          <p className="text-muted-foreground text-lg">
            Create a new password for your account
          </p>
        </div>
      </div>

      <section className="py-16 md:py-24 bg-white dark:bg-zinc-900">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-md mx-auto">
            <div className="bg-white/90 dark:bg-zinc-900/90 p-10 rounded-2xl border border-primary/10 backdrop-blur">
              <Link
                href="/login"
                className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to login
              </Link>

              {!resetSuccess ? (
                <>
                  <div className="mb-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                      <Lock className="h-6 w-6 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Create new password</h2>
                    <p className="text-muted-foreground">
                      Your new password must be different from previously used passwords.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium mb-2"
                      >
                        New password
                      </label>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/60 transition"
                        placeholder="Enter new password"
                        disabled={isLoading}
                      />
                      {password && (
                        <div className="mt-2">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-gray-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  passwordStrength.score === 1
                                    ? "w-1/5 bg-red-600"
                                    : passwordStrength.score === 2
                                    ? "w-2/5 bg-orange-600"
                                    : passwordStrength.score === 3
                                    ? "w-3/5 bg-yellow-600"
                                    : passwordStrength.score === 4
                                    ? "w-4/5 bg-blue-600"
                                    : passwordStrength.score === 5
                                    ? "w-full bg-green-600"
                                    : "w-0"
                                }`}
                              />
                            </div>
                            <span
                              className={`text-xs font-medium ${passwordStrength.color}`}
                            >
                              {passwordStrength.label}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Use 8+ characters with a mix of letters, numbers & symbols
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="confirmPassword"
                        className="block text-sm font-medium mb-2"
                      >
                        Confirm password
                      </label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/60 transition"
                        placeholder="Confirm new password"
                        disabled={isLoading}
                      />
                      {confirmPassword && password !== confirmPassword && (
                        <p className="text-xs text-red-600 mt-1">
                          Passwords do not match
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full"
                      disabled={
                        isLoading ||
                        !password ||
                        !confirmPassword ||
                        password !== confirmPassword
                      }
                    >
                      {isLoading ? "Resetting..." : "Reset password"}
                    </Button>
                  </form>
                </>
              ) : (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Password reset successful!</h2>
                  <p className="text-muted-foreground mb-6">
                    Your password has been reset successfully. You can now log in with your new password.
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Redirecting to login page...
                  </p>
                  <Button onClick={() => router.push("/login")} className="w-full">
                    Go to login
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}