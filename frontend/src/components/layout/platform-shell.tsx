"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Activity, ArrowUpRight, BookOpen, ChevronDown, CircleHelp, ClipboardList, LayoutDashboard, LogOut, Settings, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { initials } from "@/lib/api";
import { Brand } from "@/components/ui/brand";
import { SignalLoader } from "@/components/ui/signal-loader";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/assessments", label: "Assessments", icon: ClipboardList },
  { href: "/documentation", label: "Evaluator guide", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  if (isPending || !session) return <div className="full-screen-loader"><SignalLoader label="Opening secure workspace" /></div>;

  const user = session.user;
  return (
    <div className="app-frame">
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link key={href} href={href} className={`nav-link ${active ? "active" : ""}`}>
                <Icon size={17} strokeWidth={1.8} />
                <span>{label}</span>
                {active && <motion.i layoutId="nav-active" className="nav-active-mark" />}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-note">
          <div className="sidebar-note-icon"><ShieldCheck size={17} /></div>
          <div><strong>Assessment sandbox</strong><span>Fictional scenarios · v1.0</span></div>
        </div>
        <button className="nav-link help-link" onClick={() => router.push("/documentation")}><CircleHelp size={17} /> Help & rubric <ArrowUpRight size={14} /></button>
        <div className="sidebar-footer">VIVOKI · CYBERSECURITY</div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-context"><span className="status-dot" /> <span>Assessment environment</span><span className="topbar-divider">/</span><span className="topbar-current">{pathname.split("/")[1]?.replace(/-/g, " ") || "overview"}</span></div>
          <div className="topbar-actions">
            <div className="environment-chip"><Activity size={13} /> SYSTEM OPERATIONAL</div>
            <div className="profile-wrap">
              <button className="profile-trigger" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen}>
                <span className="avatar">{initials(user.name)}</span>
                <span className="profile-name">{user.name}</span>
                <ChevronDown size={14} className={menuOpen ? "rotate-180" : ""} />
              </button>
              {menuOpen && <div className="profile-menu"><div className="profile-menu-email">{user.email}</div><button onClick={async () => { await authClient.signOut(); router.replace("/login"); }}><LogOut size={15} /> Sign out</button></div>}
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
