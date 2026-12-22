"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function AuthForm() {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError("");
    try {
      if (register) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error((await res.json()).error);
      }
      const result = await signIn("credentials", { email: data.email, password: data.password, redirect: false })
        .catch(() => { throw new Error("Sign-in was blocked or failed. Wait a minute and try again."); });
      if (result?.error) throw new Error("Email or password is incorrect.");
      window.location.assign("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 border-t border-slate-800 pt-6">
      {register && <input className="field" name="name" aria-label="Name" placeholder="Name" maxLength={80} required />}
      <input className="field" name="email" type="email" aria-label="Email" placeholder="Email" autoComplete="email" required />
      <input className="field" name="password" type="password" aria-label="Password" placeholder="Password (8+ characters)"
        autoComplete={register ? "new-password" : "current-password"} minLength={8} maxLength={128} required />
      {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Working…" : register ? "Create account" : "Sign in"}</button>
      <button type="button" className="text-sm text-slate-400 underline" onClick={() => { setRegister(!register); setError(""); }}>
        {register ? "Have an account? Sign in" : "New here? Register"}
      </button>
    </form>
  );
}
