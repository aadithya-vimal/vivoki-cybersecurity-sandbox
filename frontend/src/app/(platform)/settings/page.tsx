"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Bell,
  Camera,
  CheckCircle2,
  Download,
  KeyRound,
  Monitor,
  Settings,
  ShieldAlert,
  Trash2,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch, initials } from "@/lib/api";
import { Panel } from "@/components/ui/panel";
import { SignalLoader } from "@/components/ui/signal-loader";

type Tab = "profile" | "security" | "preferences" | "notifications" | "privacy";

type UserProfilePayload = {
  userId: string;
  displayName: string | null;
  avatarUrl: string;
  jobTitle: string;
  department: string;
  organization: string;
  timezone: string;
  locale: string;
  bio: string;
  preferences: {
    reducedMotion?: boolean;
    compactDensity?: boolean;
    highContrastFocus?: boolean;
    autosaveIntervalMs?: number;
    securityAlerts?: boolean;
    completionSummaries?: boolean;
    platformUpdates?: boolean;
  };
  updatedAt: string;
};

type SessionRecord = {
  id: string;
  token: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string | Date;
  expiresAt: string | Date;
};

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
];

const LOCALES = [
  { value: "en-US", label: "English (United States)" },
  { value: "en-GB", label: "English (United Kingdom)" },
  { value: "en-IN", label: "English (India)" },
];

async function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas rendering unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/webp", 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function SettingsPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<Tab>("profile");

  // Profile & identity state
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [organization, setOrganization] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [locale, setLocale] = useState("en-US");
  const [bio, setBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; ok: boolean } | null>(null);

  // Security & sessions state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [sessionMsg, setSessionMsg] = useState("");

  // Workspace & accessibility preferences
  const [reducedMotion, setReducedMotion] = useState(false);
  const [compactDensity, setCompactDensity] = useState(false);
  const [highContrastFocus, setHighContrastFocus] = useState(false);
  const [autosaveIntervalMs, setAutosaveIntervalMs] = useState(1500);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState("");

  // Notifications
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [completionSummaries, setCompletionSummaries] = useState(true);
  const [platformUpdates, setPlatformUpdates] = useState(false);
  const [savingNotifs, setSavingNotifs] = useState(false);
  const [notifsMsg, setNotifsMsg] = useState("");

  // Data export & account deletion
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!session?.user) return;
    setDisplayName(session.user.name || "");
    if (session.user.image) setAvatarUrl(session.user.image);

    apiFetch<UserProfilePayload>("users/profile")
      .then((p) => {
        if (p.displayName) setDisplayName(p.displayName);
        if (p.avatarUrl !== undefined) setAvatarUrl(p.avatarUrl || "");
        if (p.jobTitle) setJobTitle(p.jobTitle);
        if (p.department) setDepartment(p.department);
        if (p.organization) setOrganization(p.organization);
        if (p.timezone) setTimezone(p.timezone);
        if (p.locale) setLocale(p.locale);
        if (p.bio) setBio(p.bio);
        const prefs = p.preferences || {};
        if (prefs.reducedMotion !== undefined) setReducedMotion(Boolean(prefs.reducedMotion));
        if (prefs.compactDensity !== undefined) setCompactDensity(Boolean(prefs.compactDensity));
        if (prefs.highContrastFocus !== undefined) setHighContrastFocus(Boolean(prefs.highContrastFocus));
        if (prefs.autosaveIntervalMs) setAutosaveIntervalMs(Number(prefs.autosaveIntervalMs));
        if (prefs.securityAlerts !== undefined) setSecurityAlerts(Boolean(prefs.securityAlerts));
        if (prefs.completionSummaries !== undefined) setCompletionSummaries(Boolean(prefs.completionSummaries));
        if (prefs.platformUpdates !== undefined) setPlatformUpdates(Boolean(prefs.platformUpdates));
      })
      .catch(() => {});

    const storedMotion = localStorage.getItem("vivoki-reduced-motion");
    if (storedMotion === "true") setReducedMotion(true);
  }, [session]);

  async function loadSessions() {
    setLoadingSessions(true);
    try {
      const res = await authClient.listSessions();
      if (Array.isArray(res.data)) {
        setSessions(res.data as SessionRecord[]);
      }
    } catch {
      // Ignore if unavailable
    } finally {
      setLoadingSessions(false);
    }
  }

  useEffect(() => {
    if (tab === "security" && session) {
      void loadSessions();
    }
  }, [tab, session]);

  async function handleAvatarSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setProfileMsg({ text: "Please select a PNG, JPEG, or WebP image.", ok: false });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileMsg({ text: "Image must be smaller than 5 MB.", ok: false });
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarUrl(dataUrl);
      setProfileMsg({ text: "Photo ready — click Save profile to apply.", ok: true });
    } catch (e) {
      setProfileMsg({ text: e instanceof Error ? e.message : "Failed to process image.", ok: false });
    }
  }

  async function saveProfile() {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await apiFetch("users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          displayName,
          avatarUrl,
          jobTitle,
          department,
          organization,
          timezone,
          locale,
          bio,
        }),
      });
      await authClient.updateUser({
        name: displayName.trim() || session?.user?.name || "Candidate",
        image: avatarUrl || null,
      });
      window.dispatchEvent(new Event("vivoki-profile-updated"));
      setProfileMsg({ text: "Profile and identity settings saved.", ok: true });
    } catch (e) {
      setProfileMsg({ text: e instanceof Error ? e.message : "Failed to save profile.", ok: false });
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword() {
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ text: "Passwords do not match.", ok: false });
      return;
    }
    if (newPassword.length < 10) {
      setPasswordMsg({ text: "Password must be at least 10 characters.", ok: false });
      return;
    }
    setSavingPassword(true);
    setPasswordMsg(null);
    try {
      const result = await authClient.changePassword({ currentPassword, newPassword });
      if (result.error) throw new Error(result.error.message || "Failed to change password.");
      setPasswordMsg({ text: "Password changed successfully.", ok: true });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      setPasswordMsg({ text: e instanceof Error ? e.message : "Failed to change password.", ok: false });
    } finally {
      setSavingPassword(false);
    }
  }

  async function revokeSession(token: string) {
    setSessionMsg("");
    try {
      await authClient.revokeSession({ token });
      setSessionMsg("Session revoked.");
      await loadSessions();
    } catch {
      setSessionMsg("Unable to revoke session.");
    }
  }

  async function revokeOtherSessions() {
    setSessionMsg("");
    try {
      await authClient.revokeOtherSessions();
      setSessionMsg("All other sessions signed out.");
      await loadSessions();
    } catch {
      setSessionMsg("Unable to revoke other sessions.");
    }
  }

  async function savePreferences() {
    setSavingPrefs(true);
    setPrefsMsg("");
    localStorage.setItem("vivoki-reduced-motion", String(reducedMotion));
    localStorage.setItem("vivoki-autosave-ms", String(autosaveIntervalMs));
    try {
      await apiFetch("users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          preferences: {
            reducedMotion,
            compactDensity,
            highContrastFocus,
            autosaveIntervalMs,
          },
        }),
      });
      setPrefsMsg("Workspace preferences saved.");
    } catch {
      setPrefsMsg("Saved locally; server sync failed.");
    } finally {
      setSavingPrefs(false);
    }
  }

  async function saveNotifications() {
    setSavingNotifs(true);
    setNotifsMsg("");
    try {
      await apiFetch("users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          preferences: {
            securityAlerts,
            completionSummaries,
            platformUpdates,
          },
        }),
      });
      setNotifsMsg("Notification preferences saved.");
    } catch {
      setNotifsMsg("Failed to save notification preferences.");
    } finally {
      setSavingNotifs(false);
    }
  }

  async function exportAllData() {
    setExporting(true);
    setExportMsg("");
    try {
      const data = await apiFetch<Record<string, unknown>>("users/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `vivoki-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setExportMsg("Account archive downloaded.");
    } catch (e) {
      setExportMsg(e instanceof Error ? e.message : "Failed to export data.");
    } finally {
      setExporting(false);
    }
  }

  async function deleteAccountPermanently() {
    if (deleteConfirmText.trim() !== "DELETE") {
      setDeleteError('Type "DELETE" exactly to confirm permanent account erasure.');
      return;
    }
    if (!deletePassword) {
      setDeleteError("Enter your current password to authorise account deletion.");
      return;
    }
    setDeletingAccount(true);
    setDeleteError("");
    try {
      await apiFetch("users/me", { method: "DELETE" });
      const res = await authClient.deleteUser({ password: deletePassword });
      if (res?.error) {
        throw new Error(res.error.message || "Authentication record deletion failed.");
      }
      localStorage.removeItem("vivoki-reduced-motion");
      localStorage.removeItem("vivoki-autosave-ms");
      router.replace("/login");
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Account deletion failed.");
      setDeletingAccount(false);
    }
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profile & Identity", icon: <User size={15} /> },
    { id: "security", label: "Security & Sessions", icon: <KeyRound size={15} /> },
    { id: "preferences", label: "Workspace & Accessibility", icon: <Settings size={15} /> },
    { id: "notifications", label: "Notifications", icon: <Bell size={15} /> },
    { id: "privacy", label: "Data & Account Deletion", icon: <ShieldAlert size={15} /> },
  ];

  if (!session) return <SignalLoader label="Loading settings" />;

  return (
    <motion.div className="page-stack" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ENTERPRISE ACCOUNT / DATA &amp; SECURITY CONTROLS</div>
          <h1>Settings</h1>
          <p>Manage your identity, profile picture, active sessions, workspace preferences, data export, and account lifecycle.</p>
        </div>
      </div>

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {tabs.map((t) => (
            <button key={t.id} className={`settings-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>

        <div className="settings-panel">
          {tab === "profile" && (
            <Panel>
              <div className="settings-section-title">Profile picture &amp; identity</div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName || session.user.name}
                    style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: "1px solid var(--line)" }}
                  />
                ) : (
                  <span
                    className="avatar"
                    style={{ width: 72, height: 72, fontSize: 22, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                  >
                    {initials(displayName || session.user.name)}
                  </span>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      style={{ display: "none" }}
                      onChange={(e) => void handleAvatarSelect(e)}
                    />
                    <button type="button" className="button button-secondary" onClick={() => fileInputRef.current?.click()}>
                      <Camera size={14} /> Upload photo
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        className="button button-quiet"
                        onClick={() => {
                          setAvatarUrl("");
                          setProfileMsg({ text: "Photo removed — click Save profile to apply.", ok: true });
                        }}
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                  <small style={{ color: "var(--muted)", fontSize: 11 }}>PNG, JPEG or WebP up to 5 MB. Resized automatically to 256×256.</small>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div className="settings-field">
                  <label>Display name</label>
                  <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your full name" />
                </div>
                <div className="settings-field">
                  <label>Email address (primary identifier)</label>
                  <input value={session.user.email || ""} disabled />
                </div>
                <div className="settings-field">
                  <label>Job title / role</label>
                  <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Security Analyst" />
                </div>
                <div className="settings-field">
                  <label>Department</label>
                  <input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Information Security" />
                </div>
                <div className="settings-field">
                  <label>Organisation</label>
                  <input value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="e.g. Vivoki Security" />
                </div>
                <div className="settings-field">
                  <label>Timezone</label>
                  <select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label>Language / locale</label>
                  <select value={locale} onChange={(e) => setLocale(e.target.value)}>
                    {LOCALES.map((loc) => (
                      <option key={loc.value} value={loc.value}>{loc.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="settings-field" style={{ marginTop: 14 }}>
                <label>Professional bio</label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Optional summary of your cybersecurity or compliance focus."
                />
              </div>

              {profileMsg && (
                <div style={{ fontSize: 12, color: profileMsg.ok ? "var(--emerald)" : "var(--coral)", marginTop: 6 }}>
                  {profileMsg.text}
                </div>
              )}

              <button className="button button-primary" style={{ width: "fit-content", marginTop: 12 }} onClick={() => void saveProfile()} disabled={savingProfile}>
                {savingProfile ? "Saving…" : "Save profile"}
              </button>
            </Panel>
          )}

          {tab === "security" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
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
                {passwordMsg && (
                  <div style={{ fontSize: 12, color: passwordMsg.ok ? "var(--emerald)" : "var(--coral)" }}>
                    {passwordMsg.text}
                  </div>
                )}
                <button className="button button-primary" style={{ width: "fit-content", marginTop: 8 }} onClick={() => void changePassword()} disabled={savingPassword}>
                  {savingPassword ? "Changing…" : "Change password"}
                </button>
              </Panel>

              <Panel>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
                  <div className="settings-section-title" style={{ marginBottom: 0 }}>Active sessions</div>
                  <button type="button" className="button button-secondary" onClick={() => void revokeOtherSessions()}>
                    Sign out other sessions
                  </button>
                </div>
                {sessionMsg && <div style={{ fontSize: 12, color: "var(--emerald)", marginBottom: 8 }}>{sessionMsg}</div>}
                {loadingSessions ? (
                  <p style={{ fontSize: 12, color: "var(--muted)" }}>Loading active sessions…</p>
                ) : sessions.length === 0 ? (
                  <p style={{ fontSize: 12, color: "var(--text-soft)" }}>Current authenticated session active.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {sessions.map((s) => {
                      const isCurrent = s.token === session.session?.token;
                      return (
                        <div
                          key={s.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 12,
                            padding: "10px 12px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                            background: "rgba(255,255,255,0.02)",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Monitor size={16} />
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600 }}>
                                {s.userAgent ? s.userAgent.slice(0, 64) : "Browser session"}{" "}
                                {isCurrent && <span style={{ color: "var(--emerald)", fontSize: 11 }}>(Current)</span>}
                              </div>
                              <div style={{ fontSize: 11, color: "var(--muted)" }}>
                                IP: {s.ipAddress || "local"} · Expires {new Date(s.expiresAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          {!isCurrent && (
                            <button type="button" className="button button-quiet" onClick={() => void revokeSession(s.token)}>
                              Revoke
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Panel>
            </div>
          )}

          {tab === "preferences" && (
            <Panel>
              <div className="settings-section-title">Accessibility &amp; workspace behaviour</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
                  Reduce motion — minimises transitions and animations
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={compactDensity} onChange={(e) => setCompactDensity(e.target.checked)} />
                  Compact workspace density — tighter padding in evidence and triage lists
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={highContrastFocus} onChange={(e) => setHighContrastFocus(e.target.checked)} />
                  High-contrast keyboard focus outlines
                </label>
                <div className="settings-field" style={{ maxWidth: 280 }}>
                  <label>Written-response autosave delay</label>
                  <select value={autosaveIntervalMs} onChange={(e) => setAutosaveIntervalMs(Number(e.target.value))}>
                    <option value={1500}>1.5 seconds (default)</option>
                    <option value={3000}>3.0 seconds</option>
                    <option value={5000}>5.0 seconds</option>
                  </select>
                </div>
              </div>
              {prefsMsg && <div style={{ fontSize: 12, color: "var(--emerald)", marginTop: 10 }}>{prefsMsg}</div>}
              <button className="button button-primary" style={{ width: "fit-content", marginTop: 14 }} onClick={() => void savePreferences()} disabled={savingPrefs}>
                {savingPrefs ? "Saving…" : "Save preferences"}
              </button>
            </Panel>
          )}

          {tab === "notifications" && (
            <Panel>
              <div className="settings-section-title">Notification controls</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={securityAlerts} onChange={(e) => setSecurityAlerts(e.target.checked)} />
                  Security &amp; new session alerts
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={completionSummaries} onChange={(e) => setCompletionSummaries(e.target.checked)} />
                  Assessment completion &amp; evaluator review summaries
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={platformUpdates} onChange={(e) => setPlatformUpdates(e.target.checked)} />
                  New scenario releases and rubric updates
                </label>
              </div>
              {notifsMsg && <div style={{ fontSize: 12, color: "var(--emerald)", marginTop: 10 }}>{notifsMsg}</div>}
              <button className="button button-primary" style={{ width: "fit-content", marginTop: 14 }} onClick={() => void saveNotifications()} disabled={savingNotifs}>
                {savingNotifs ? "Saving…" : "Save notifications"}
              </button>
            </Panel>
          )}

          {tab === "privacy" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Panel>
                <div className="settings-section-title">Data portability &amp; export</div>
                <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 14 }}>
                  Download a complete machine-readable JSON archive of your profile, assessment attempts, saved responses, rubric scores, and session audit events.
                </p>
                {exportMsg && <div style={{ fontSize: 12, color: "var(--emerald)", marginBottom: 10 }}>{exportMsg}</div>}
                <button type="button" className="button button-secondary" onClick={() => void exportAllData()} disabled={exporting}>
                  <Download size={15} /> {exporting ? "Preparing archive…" : "Download my data (JSON)"}
                </button>
              </Panel>

              <Panel>
                <div className="settings-section-title">Stored data inventory</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, color: "var(--text-soft)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle2 size={14} style={{ color: "var(--emerald)" }} />
                    <span><strong>Identity store (<code>auth.sqlite</code>):</strong> Name, email, hashed password, profile picture, and active sessions.</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle2 size={14} style={{ color: "var(--emerald)" }} />
                    <span><strong>Assessment store (<code>assessment.db</code>):</strong> Profile metadata, attempts, action logs, audit telemetry, and rubric results.</span>
                  </div>
                </div>
              </Panel>

              <Panel>
                <div className="settings-section-title" style={{ color: "var(--coral)", display: "flex", alignItems: "center", gap: 8 }}>
                  <Trash2 size={16} /> Danger zone — Complete account deletion
                </div>
                <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 14, lineHeight: 1.6 }}>
                  Permanently delete your account across both the assessment database and authentication store. This action immediately erases your profile, profile picture, all assessment attempts, saved answers, scores, integrity audit logs, active sessions, and login credentials. <strong>This cannot be undone.</strong>
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 12 }}>
                  <div className="settings-field">
                    <label>Type DELETE to confirm</label>
                    <input
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="DELETE"
                    />
                  </div>
                  <div className="settings-field">
                    <label>Current password</label>
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                  </div>
                </div>
                {deleteError && <div style={{ fontSize: 12, color: "var(--coral)", marginBottom: 10 }}>{deleteError}</div>}
                <button
                  type="button"
                  className="button"
                  style={{
                    background: "rgba(239, 68, 68, 0.14)",
                    border: "1px solid var(--coral)",
                    color: "var(--coral)",
                    width: "fit-content",
                  }}
                  onClick={() => void deleteAccountPermanently()}
                  disabled={deletingAccount}
                >
                  <Trash2 size={14} /> {deletingAccount ? "Deleting account…" : "Permanently delete account & all data"}
                </button>
              </Panel>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
