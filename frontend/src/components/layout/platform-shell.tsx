"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Activity, Award, BookOpen, ChevronDown, CircleHelp, ClipboardList, LayoutDashboard, LogOut, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch, initials } from "@/lib/api";
import { Brand } from "@/components/ui/brand";
import { SignalLoader } from "@/components/ui/signal-loader";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/assessments", label: "Assessments", icon: ClipboardList },
  { href: "/badges", label: "Badges", icon: Award },
  { href: "/documentation", label: "Evaluator guide", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOverride, setProfileOverride] = useState<{ displayName?: string | null; avatarUrl?: string }>({});

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session) return;
    const loadProfile = () => {
      apiFetch<{ displayName: string | null; avatarUrl?: string }>("users/profile")
        .then((p) => setProfileOverride({ displayName: p.displayName, avatarUrl: p.avatarUrl || "" }))
        .catch(() => {});
    };
    loadProfile();
    window.addEventListener("vivoki-profile-updated", loadProfile);
    return () => window.removeEventListener("vivoki-profile-updated", loadProfile);
  }, [session]);

  if (isPending || !session) return <div className="full-screen-loader"><SignalLoader label="Opening secure workspace" /></div>;

  const user = session.user;
  const shownName = profileOverride.displayName || user.name;
  const shownAvatar = profileOverride.avatarUrl || user.image || "";

  return (
    <div className="app-frame">
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <Link href="/dashboard" aria-label="Vivoki Cybersecurity home">
              <Brand />
            </Link>
            <div className="topbar-context">
              <span className="topbar-divider">/</span>
              <span className="status-dot" />
              <span>Assessment environment</span>
              <span className="topbar-divider">/</span>
              <span className="topbar-current">{pathname.split("/")[1]?.replace(/-/g, " ") || "overview"}</span>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="environment-chip"><Activity size={13} /> SYSTEM OPERATIONAL</div>
            <div className="profile-wrap">
              <button className="profile-trigger" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen}>
                {shownAvatar ? (
                  <img src={shownAvatar} alt={shownName} className="avatar" style={{ objectFit: "cover" }} />
                ) : (
                  <span className="avatar">{initials(shownName)}</span>
                )}
                <span className="profile-name">{shownName}</span>
                <ChevronDown size={14} className={menuOpen ? "rotate-180" : ""} />
              </button>
              {menuOpen && (
                <div className="profile-menu">
                  <div className="profile-menu-email">{user.email}</div>
                  <button onClick={() => { setMenuOpen(false); router.push("/settings"); }}><Settings size={15} /> Account settings</button>
                  <button onClick={async () => { await authClient.signOut(); router.replace("/login"); }}><LogOut size={15} /> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <nav className="bottom-navbar" aria-label="Main navigation">
        <div className="bottom-navbar-inner">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link key={href} href={href} className={`bottom-nav-link ${active ? "active" : ""}`}>
                <Icon size={17} strokeWidth={1.85} />
                <span>{label}</span>
                {active && <motion.i layoutId="bottom-nav-active" className="bottom-nav-active-mark" />}
              </Link>
            );
          })}
          <button className="bottom-nav-link" onClick={() => router.push("/documentation#scoring")}>
            <CircleHelp size={17} strokeWidth={1.85} />
            <span>Rubric</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
