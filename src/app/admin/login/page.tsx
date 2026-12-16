"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { BrandMark } from "@/components/storefront/BrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Sign in failed.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F6F7] px-4 py-12 text-zinc-950">
      <div className="w-full max-w-md rounded-[24px] border border-zinc-200/80 bg-white p-8 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.12)] sm:p-10">
        <div className="mb-8 flex items-center justify-between">
          <BrandMark />
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-600">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Admin
          </span>
        </div>

        <h1 className="text-xl font-medium tracking-[-0.02em] text-zinc-950">
          Sign in to D PRIME Dashboard
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
          Manage products, Flipkart purchase links, homepage cards, journal
          articles, and brand settings.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-medium text-zinc-700"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@dprime.in"
              className="w-full rounded-xl border border-zinc-200 bg-[#FAFAFB] px-4 py-3 text-sm text-zinc-950 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium text-zinc-700"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-zinc-200 bg-[#FAFAFB] px-4 py-3 text-sm text-zinc-950 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-zinc-950 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-zinc-100 pt-5 text-center">
          <Link
            href="/"
            className="text-xs text-zinc-500 transition-colors hover:text-zinc-950"
          >
            &larr; Return to D PRIME Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
