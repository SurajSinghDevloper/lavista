"use client";

import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ApiClientError, api } from "@/lib/api-client";
import { userMessage } from "@/components/ui";

/** Where to go after signing in: only a page of this site (blocks "//evil.com", "/\evil.com", "https://…"). */
function safeNext(next: string | null) {
  if (!next) return "/dashboard";
  try {
    const url = new URL(next, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname.startsWith("/login")) return "/dashboard";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/dashboard";
  }
}

export function LoginForm() {
  const sp = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(0); // seconds to wait after "too many attempts"
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || wait > 0) return;
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/login", { email: email.trim(), password, deviceName: navigator.userAgent.slice(0, 80) });
      window.location.replace(safeNext(sp.get("next")));
    } catch (err) {
      setError(userMessage(err));
      setPassword("");
      setShow(false);
      // the server has slowed this down – don't let the button be hammered meanwhile
      if (err instanceof ApiClientError && err.status === 429) setWait(30);
      setLoading(false);
      passwordRef.current?.focus();
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-sm">
      <h2 className="font-display text-3xl font-semibold">Welcome back</h2>
      <p className="mt-1 text-sm text-muted">Sign in with your email or phone number.</p>
      <div className="mt-8 space-y-4">
        <div>
          <label className="label" htmlFor="email">
            Email or phone
          </label>
          <input
            id="email"
            name="username"
            className="input h-11"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="email"
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <input
              ref={passwordRef}
              id="password"
              name="password"
              type={show ? "text" : "password"}
              className="input h-11 pr-10"
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={200}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || wait > 0}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-ink text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
        >
          {loading && <Loader2 className="size-4 animate-spin" />}
          {wait > 0 ? `Try again in ${wait}s` : "Sign in"}
        </button>
      </div>
      <p className="mt-6 text-xs text-muted">Forgot your password? Ask your admin to reset it from Team → Members.</p>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-stone-400">
        <LockKeyhole className="size-3.5" /> Secure sign-in · repeated wrong passwords lock the account for 15 minutes.
      </p>
    </form>
  );
}
