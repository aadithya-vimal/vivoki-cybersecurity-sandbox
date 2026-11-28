"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { KeyRound, Settings, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Panel } from "@/components/ui/panel";
import { SignalLoader } from "@/components/ui/signal-loader";

type Tab = "profile" | "security" | "preferences";

export default function SettingsPage() {
  const { data: session } = authClient.useSession();
  const [tab, setTab] = useState<Tab>("profile");
  // Profile state
  const [displayName, setDisplayName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  // Security state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState("");
  // Prefs state
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (session?.user?.name) setDisplayName(session.user.name);
    apiFetch<{ displayName: string | null; preferences: Record<string, unknown> }>("users/profile")
      .then((p) => {
        if (p.displayName) setDisplayName(p.displayName);
        if (p.preferences?.reducedMotion) setReducedMotion(Boolean(p.preferences.reducedMotion));
      })
      .catch(() => {});
    const stored = localStorage.getItem("vivoki-reduced-motion");
    if (stored === "true") setReducedMotion(true);
  }, [session]);

  async function saveProfile() {
    setSavingProfile(true);
    setProfileMsg("");
    try {
      await apiFetch("users/profile", { method: "PATCH", body: JSON.stringify({ displayName }) });
      setProfileMsg("Profile updated.");
    } catch (e) {
      setProfileMsg(e instanceof Error ? e.message : "Failed to save.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword() {
    if (newPassword !== confirmPassword) { setPasswordMsg("Passwords do not match."); return; }
    if (newPassword.length < 10) { setPasswordMsg("Password must be at least 10 characters."); return; }
    setSavingPassword(true);
    setPasswordMsg("");
    try {
      const result = await authClient.changePassword({ currentPassword, newPassword });
      if (result.error) throw new Error(result.error.message || "Failed");
      setPasswordMsg("Password changed successfully.");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (e) {
      setPasswordMsg(e instanceof Error ? e.message : "Failed to change password.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function savePreferences() {
    localStorage.setItem("vivoki-reduced-motion", String(reducedMotion));
    try {
      await apiFetch("users/profile", { method: "PATCH", body: JSON.stringify({ preferences: { reducedMotion } }) });
    } catch {}
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profile", icon: <User size={15} /> },
    { id: "security", label: "Security", icon: <KeyRound size={15} /> },
    { id: "preferences", label: "Preferences", icon: <Settings size={15} /> },
  ];

  if (!session) return <SignalLoader label="Loading settings" />;

  return (
    <motion.div className="page-stack" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ACCOUNT / WORKSPACE PREFERENCES</div>
          <h1>Settings</h1>
          <p>Manage your profile, security and preferences.</p>
        </div>
      </div>
      <div className="settings-layout">
        <nav className="settings-nav">
          {tabs.map((t) => (
            <button key={t.id} className={`settings-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
        <div className="settings-panel">
          {tab === "profile" && (
            <Panel>
              <div className="settings-section-title">Profile information</div>
              <div className="settings-field">
                <label>Display name</label>
                <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" />
              </div>
              <div className="settings-field">
                <label>Email address (read-only)</label>
                <input value={session.user.email || ""} disabled />
              </div>
              {profileMsg && <div style={{ fontSize: 12, color: profileMsg.includes("Failed") ? "var(--coral)" : "var(--emerald)" }}>{profileMsg}</div>}
              <button className="button button-primary" style={{ width: "fit-content", marginTop: 8 }} onClick={saveProfile} disabled={savingProfile}>
                {savingProfile ? "Saving…" : "Save profile"}
              </button>
            </Panel>
          )}
          {tab === "security" && (
            <Panel>
              <div className="settings-section-title">Change password</div>
              <div className="settings-field">
                <label>Current password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" />
              </div>
              <div className="settings-field">
                <label>New password (minimum 10 characters)</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" />
              </div>
              <div className="settings-field">
                <label>Confirm new password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" />
              </div>
              {passwordMsg && <div style={{ fontSize: 12, color: passwordMsg.includes("success") ? "var(--emerald)" : "var(--coral)" }}>{passwordMsg}</div>}
              <button className="button button-primary" style={{ width: "fit-content", marginTop: 8 }} onClick={changePassword} disabled={savingPassword}>
                {savingPassword ? "Changing…" : "Change password"}
              </button>
              <div style={{ marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
                <div className="settings-section-title">Active sessions</div>
                <p style={{ fontSize: 12, color: "var(--text-soft)", marginTop: 8 }}>Session management is handled by Better Auth. Sign out of this session using the profile menu in the top bar.</p>
              </div>
            </Panel>
          )}
          {tab === "preferences" && (
            <Panel>
              <div className="settings-section-title">Accessibility</div>
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13 }}>
                <input type="checkbox" checked={reducedMotion} onChange={(e) => { setReducedMotion(e.target.checked); }} />
                Reduce motion — minimises transitions and animations
              </label>
              <button className="button button-secondary" style={{ width: "fit-content", marginTop: 12 }} onClick={savePreferences}>
                Save preferences
              </button>
              <div style={{ marginTop: 16, fontSize: 11, color: "var(--muted)", lineHeight: 1.6 }}>
                Preference changes take effect on next page load. Preferences are saved to your account and this browser.
              </div>
            </Panel>
          )}
        </div>
      </div>
    </motion.div>
  );
}
