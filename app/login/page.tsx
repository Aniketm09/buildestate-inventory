
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Building2,
  LockKeyhole,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        throw new Error("Invalid email or password. Please try again.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError || !profile) {
        await supabase.auth.signOut();

        throw new Error(
          "Your account profile was not found. Please contact the administrator."
        );
      }

      if (profile.role === "builder") {
        router.replace("/builder/dashboard");
      } else if (profile.role === "buyer") {
        router.replace("/buyer/dashboard");
      } else {
        await supabase.auth.signOut();

        throw new Error(
          "Invalid account role. Please contact the administrator."
        );
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f3f6fb] px-3 py-5 sm:px-6 sm:py-8">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_70px_-30px_rgba(15,35,75,0.22)] sm:rounded-3xl">

        {/* Header */}
        <header className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link href="/login" className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#173b70] text-white">
              <Building2 size={22} />
            </span>

            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              BuildEstate<span className="text-blue-600">.</span>
            </span>
          </Link>

          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            New to BuildEstate?{" "}
            <Link
              href="/register"
              className="font-bold text-blue-700 hover:underline"
            >
              Create account
            </Link>
          </p>
        </header>

        {/* Login Content */}
        <div className="mx-auto w-full max-w-md px-5 py-8 sm:px-8 sm:py-11">

          {/* Heading */}
          <div className="mb-7 text-center sm:mb-8">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <LockKeyhole size={26} />
            </span>

            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Welcome Back
            </p>

            <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-3xl">
              Sign in to BuildEstate
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
              Enter your credentials to access your account and dashboard.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-slate-800"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={inputClass}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-slate-800"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-700"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#173b70] px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}

              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-7 border-t border-slate-100 pt-6 text-center">
            <p className="text-sm leading-6 text-slate-500">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-blue-700 hover:underline"
              >
                Register Now
              </Link>
            </p>
          </div>

          {/* Security */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
            <ShieldCheck size={15} />
            Secure account access
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-center">
          <p className="text-xs text-slate-400">
            © 2026 BuildEstate. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
