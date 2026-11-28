"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Brand } from "@/components/ui/brand";
import { SignalLoader } from "@/components/ui/signal-loader";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = isRegister
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) throw new Error(result.error.message || "Authentication failed");
      const next = searchParams.get("next");
      router.replace(next?.startsWith("/") ? next : "/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to authenticate. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-layout">
      <motion.section className="auth-aside" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="auth-aside-top"><Brand /></div>
        <div className="auth-copy">
          <div className="eyebrow"><span className="status-dot" /> CYBERSECURITY & COMPLIANCE</div>
          <h1>Make sound decisions.<br /><em>Prove your judgement.</em></h1>
          <p>A practical assessment environment built around evidence, risk decisions and clear communication.</p>
        </div>
        <div className="auth-aside-foot"><span>SIMULATED OPERATIONS ENVIRONMENT</span><span>V 1.0.0</span></div>
      </motion.section>
      <motion.section className="auth-panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.08 }}>
        <div className="auth-panel-inner">
          <div className="auth-mobile-brand"><Brand /></div>
          <div className="eyebrow">SECURE WORKSPACE ACCESS</div>
          <h2>{isRegister ? "Create your workspace" : "Welcome back"}</h2>
          <p className="auth-subtitle">{isRegister ? "Create an account to begin your assessments." : "Sign in to continue to your assessment workspace."}</p>
          <form className="auth-form" onSubmit={submit}>
            {isRegister && <label className="field"><span>Full name</span><div className="input-wrap"><UserRound size={16} /><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" required minLength={2} /></div></label>}
            <label className="field"><span>Email address</span><div className="input-wrap"><Mail size={16} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" autoComplete="email" required /></div></label>
            <label className="field"><span>Password</span><div className="input-wrap"><LockKeyhole size={16} /><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? "At least 10 characters" : "Enter your password"} autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 10 : 1} /><button className="input-action" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? <SignalLoader label="Authenticating" /> : <>{isRegister ? "Create account" : "Sign in"}<ArrowRight size={16} /></>}</button>
          </form>
          <div className="auth-switch">{isRegister ? "Already have an account?" : "New to this workspace?"} <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create account"}</Link></div>
          <div className="auth-legal">By continuing, you acknowledge that all scenarios are fictional training exercises and do not connect to real infrastructure.</div>
        </div>
      </motion.section>
    </div>
  );
}
