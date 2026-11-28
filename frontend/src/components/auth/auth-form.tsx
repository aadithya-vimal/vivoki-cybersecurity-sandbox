"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Award, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Brand } from "@/components/ui/brand";
import { SignalLoader } from "@/components/ui/signal-loader";
import { WorkspaceTransition } from "@/components/ui/workspace-transition";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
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
      setTransitioning(true);
      const next = searchParams.get("next");
      const target = isRegister ? "/onboarding" : next?.startsWith("/") ? next : "/dashboard";
      setTimeout(() => {
        router.replace(target);
        router.refresh();
      }, 1350);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to authenticate. Please try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <AnimatePresence>
        {transitioning && (
          <WorkspaceTransition
            title={isRegister ? "Account Created — Launching Diagnostic" : "Welcome Back to Vivoki"}
            subtitle={
              isRegister
                ? "Preparing your 18-question foundational cybersecurity diagnostic and Pioneer badge…"
                : "Restoring your capability radar, badges, and assessment sessions…"
            }
            steps={
              isRegister
                ? [
                    "Account provisioned & Cybersecurity Pioneer badge unlocked",
                    "Loading 18-question foundational diagnostic",
                    "Preparing capability radar & strengths calibration",
                  ]
                : [
                    "Identity & Better Auth session verified",
                    "Loading capability radar & earned credentials",
                    "Opening Vivoki Cybersecurity Sandbox",
                  ]
            }
          />
        )}
      </AnimatePresence>

      <div className="auth-layout">
        <motion.section
          className="auth-aside"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <div className="auth-aside-top">
            <Link href="/"><Brand /></Link>
          </div>
          <div className="auth-copy">
            <div className="eyebrow"><span className="status-dot" /> CYBERSECURITY &amp; COMPLIANCE</div>
            <h1>Make sound decisions.<br /><em>Prove your judgement.</em></h1>
            <p>
              Investigate realistic evidence, classify risks, communicate with stakeholders, and track your
              intellectual well-roundedness across all six NIST CSF 2.0 domains.
            </p>
            <div className="auth-feature-pills">
              <span><Sparkles size={13} /> 18-Question Baseline Diagnostic</span>
              <span><Award size={13} /> 12 Unlockable Credentials</span>
              <span><ShieldCheck size={13} /> 6 End-to-End Scenarios</span>
            </div>
          </div>
          <div className="auth-aside-foot">
            <span>SIMULATED OPERATIONS ENVIRONMENT</span>
            <span>V 2.0</span>
          </div>
        </motion.section>

        <motion.section
          className="auth-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          <div className="auth-panel-inner">
            <div className="auth-mobile-brand"><Link href="/"><Brand /></Link></div>
            <div className="eyebrow">SECURE WORKSPACE ACCESS</div>
            <h2>{isRegister ? "Create your workspace" : "Welcome back"}</h2>
            <p className="auth-subtitle">
              {isRegister
                ? "Create your account to earn your Cybersecurity Pioneer badge and take the foundational diagnostic."
                : "Sign in to continue to your assessment workspace."}
            </p>
            <form className="auth-form" onSubmit={submit}>
              {isRegister && (
                <label className="field">
                  <span>Full name</span>
                  <div className="input-wrap">
                    <UserRound size={16} />
                    <input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      autoComplete="name"
                      required
                      minLength={2}
                    />
                  </div>
                </label>
              )}
              <label className="field">
                <span>Email address</span>
                <div className="input-wrap">
                  <Mail size={16} />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </label>
              <label className="field">
                <span>Password</span>
                <div className="input-wrap">
                  <LockKeyhole size={16} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={isRegister ? "At least 10 characters" : "Enter your password"}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    required
                    minLength={isRegister ? 10 : 1}
                  />
                  <button
                    className="input-action"
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
              {error && <div className="form-error" role="alert">{error}</div>}
              <button className="button button-primary auth-submit" type="submit" disabled={busy}>
                {busy ? <SignalLoader label="Authenticating" /> : <>{isRegister ? "Create account & start diagnostic" : "Sign in"}<ArrowRight size={16} /></>}
              </button>
            </form>
            <div className="auth-switch">
              {isRegister ? "Already have an account?" : "New to this workspace?"}{" "}
              <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create account"}</Link>
            </div>
            <div className="auth-legal">
              By continuing, you acknowledge that all scenarios are fictional training exercises and do not connect to real infrastructure.
            </div>
          </div>
        </motion.section>
      </div>
    </>
  );
}
