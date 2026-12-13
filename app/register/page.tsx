
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Building2,
  UserRound,
  Check,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"buyer" | "builder">("buyer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            role,
          },
        },
      });

      if (authError) throw authError;

      if (!data.user) {
        throw new Error("Unable to create your account.");
      }

      if (data.session) {
        const { error: profileError } = await supabase
          .from("profiles")
          .upsert(
            {
              id: data.user.id,
              full_name: fullName.trim(),
              role,
            },
            { onConflict: "id" }
          );

        if (profileError) throw profileError;

        router.replace(
          role === "builder"
            ? "/builder/dashboard"
            : "/buyer/dashboard"
        );

        router.refresh();
      } else {
        setSuccess(
          "Account created successfully. Please verify your email and then sign in."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f6fb] px-3 py-5 sm:px-6 sm:py-8">

      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_20px_70px_-30px_rgba(15,35,75,0.22)]">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#173b70] text-white">
              <Building2 size={21} />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              BuildEstate<span className="text-blue-600">.</span>
            </span>
          </Link>

          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Already registered?{" "}
            <Link href="/login" className="font-bold text-blue-700 hover:underline">
              Sign in
            </Link>
          </p>
        </header>

        {/* Form container */}
        <div className="mx-auto max-w-3xl px-5 py-7 sm:px-10 sm:py-9">

          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Create your account
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Welcome to BuildEstate
            </h1>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
              Join our real estate platform to manage property projects
              or discover your preferred home.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">

            {/* Name and Email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className="mb-2 block text-sm font-bold text-slate-800">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-bold text-slate-800">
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
            </div>

            {/* Role selection */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-800">
                Select Account Type
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={() => setRole("buyer")}
                  aria-pressed={role === "buyer"}
                  className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                    role === "buyer"
                      ? "border-blue-600 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    role === "buyer"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    <UserRound size={22} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-900">Buyer</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      Explore projects and hold units
                    </span>
                  </span>

                  {role === "buyer" && (
                    <Check size={19} className="shrink-0 text-blue-700" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setRole("builder")}
                  aria-pressed={role === "builder"}
                  className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                    role === "builder"
                      ? "border-blue-600 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    role === "builder"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    <Building2 size={22} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-900">Builder</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      Manage projects and inventory
                    </span>
                  </span>

                  {role === "builder" && (
                    <Check size={19} className="shrink-0 text-blue-700" />
                  )}
                </button>
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-bold text-slate-800">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-bold text-slate-800">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Messages */}
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800">
                {success}{" "}
                <Link href="/login" className="font-bold underline">
                  Sign in
                </Link>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#173b70] py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && (
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
            <ShieldCheck size={15} />
            Secure account access
          </div>
        </div>

        <footer className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-center">
          <p className="text-xs text-slate-400">
            © 2026 BuildEstate. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
