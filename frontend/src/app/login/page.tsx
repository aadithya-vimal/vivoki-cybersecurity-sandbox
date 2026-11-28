import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return <Suspense fallback={<div className="full-screen-loader">Loading secure access…</div>}><AuthForm mode="login" /></Suspense>;
}
