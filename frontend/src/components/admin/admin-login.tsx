"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { Logo } from "@/components/logo";
import { ArrowRightIcon, ShieldIcon } from "@/components/icons";
import { adminFetch } from "@/lib/admin-api";

export function AdminLogin({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/admin/auth/me", { credentials: "same-origin", cache: "no-store" })
      .then((res) => {
        if (active && res.ok) router.replace(`/${locale}/admin`);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [locale, router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.status === 401) {
        setError("Invalid email or password.");
        return;
      }
      if (res.status === 429) {
        setError("Too many attempts. Please wait a few minutes and try again.");
        return;
      }
      if (!res.ok) {
        setError("Sign-in failed. Please check your details and try again.");
        return;
      }
      router.replace(`/${locale}/admin`);
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(120%_120%_at_20%_0%,#143d2f_0%,#0d3025_45%,#07231a_100%)] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <Logo locale={locale} tone="light" />
        </div>
        <div className="mt-8 rounded-sm border border-white/10 bg-white p-7 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.7)] md:p-9">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-100 text-forest-700">
            <ShieldIcon className="h-5 w-5" />
          </span>
          <h1 className="mt-5 font-display text-3xl text-forest-950">Admin Sign In</h1>
          <p className="mt-2 text-[0.84rem] leading-relaxed text-ink-500">
            Sign in to manage products, customer enquiries and gallery photographs.
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="admin-email" className="field-label">
                Email address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                className="field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sangramautomobiles.in"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="field-label">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                className="field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
              />
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-sm border border-[#b4453c]/25 bg-[#b4453c]/5 px-4 py-3 text-[0.8rem] text-[#8f322b]"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading || checking}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-forest-900 bg-forest-900 px-6 py-3.5 text-[0.8125rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign In"}
              {!loading && (
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              )}
            </button>
          </form>
          <p className="mt-6 border-t border-cream-300 pt-5 text-center text-[0.75rem] text-ink-400">
            <Link href={`/${locale}`} className="hover:text-forest-800">
              ← Back to website
            </Link>
          </p>
        </div>
        <p className="mt-5 text-center text-[0.7rem] text-forest-200/60">
          Authorised personnel only. Sessions are secured with an HTTP-only cookie.
        </p>
      </div>
    </div>
  );
}

export function useAdminGuard(locale: Locale) {
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; email: string; name: string } | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    adminFetch<{ user: { id: number; email: string; name: string } }>("/auth/me")
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) router.replace(`/${locale}/admin/login`);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [locale, router]);

  return { user, checking };
}
