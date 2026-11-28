"use client";

import { Lock } from "lucide-react";

export type BadgeItem = {
  id: string;
  title: string;
  category: string;
  ribbon: string;
  description: string;
  color: string;
  icon: string;
  earned: boolean;
  earnedAt: string | null;
};

const PALETTE: Record<string, { primary: string; secondary: string; glow: string; bg: string }> = {
  cyan: { primary: "#35D5CD", secondary: "#48A9F5", glow: "rgba(53, 213, 205, 0.25)", bg: "#0d292a" },
  blue: { primary: "#48A9F5", secondary: "#6C8CFF", glow: "rgba(72, 169, 245, 0.25)", bg: "#0f2238" },
  emerald: { primary: "#56C99A", secondary: "#35D5CD", glow: "rgba(86, 201, 154, 0.25)", bg: "#0d291f" },
  amber: { primary: "#E9B45B", secondary: "#F59E0B", glow: "rgba(233, 180, 91, 0.25)", bg: "#2b200d" },
  coral: { primary: "#EF716D", secondary: "#F472B6", glow: "rgba(239, 113, 109, 0.25)", bg: "#2c1416" },
  violet: { primary: "#A78BFA", secondary: "#48A9F5", glow: "rgba(167, 139, 250, 0.25)", bg: "#1f1735" },
};

export function BadgeCard({ badge }: { badge: BadgeItem }) {
  const pal = PALETTE[badge.color] || PALETTE.cyan;
  const stroke = badge.earned ? pal.primary : "#4b5959";
  const accent = badge.earned ? pal.secondary : "#374242";
  const fillBg = badge.earned ? pal.bg : "#14191a";

  return (
    <div
      className={`badge-card ${badge.earned ? "earned" : "locked"}`}
      style={
        badge.earned
          ? {
              borderColor: `${pal.primary}55`,
              boxShadow: `0 12px 30px ${pal.glow}`,
            }
          : undefined
      }
    >
      <div className="badge-card-top">
        <span className="badge-cat">{badge.category}</span>
        {badge.earned ? (
          <span className="badge-status-pill earned">EARNED</span>
        ) : (
          <span className="badge-status-pill locked" aria-label="Locked">
            <Lock size={11} />
          </span>
        )}
      </div>

      <div className="badge-medallion-wrap">
        <svg viewBox="0 0 120 120" width="106" height="106" aria-hidden="true">
          <defs>
            <linearGradient id={`grad-${badge.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={stroke} />
              <stop offset="100%" stopColor={accent} />
            </linearGradient>
          </defs>
          {/* Outer serrated/laurel ring */}
          <circle cx="60" cy="54" r="44" fill={fillBg} stroke={`url(#grad-${badge.id})`} strokeWidth="3.2" />
          <circle cx="60" cy="54" r="37" fill="none" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Inner shield */}
          <path
            d="M60 24 L80 32 V52 C80 65 71 74.5 60 80 C49 74.5 40 65 40 52 V32 Z"
            fill={badge.earned ? `${stroke}22` : "rgba(255,255,255,0.03)"}
            stroke={`url(#grad-${badge.id})`}
            strokeWidth="2.2"
          />
          {badge.earned ? (
            <path
              d="M51 53 L57.5 59.5 L70 46"
              fill="none"
              stroke={stroke}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <g transform="translate(51, 43)" fill="none" stroke="#6f7d7d" strokeWidth="2">
              <rect x="2" y="8" width="14" height="11" rx="2.5" />
              <path d="M5 8 V5 A4 4 0 0 1 13 5 V8" />
            </g>
          )}
          {/* Bottom Ribbon */}
          <path
            d="M18 82 H102 L95 96 H25 Z"
            fill={badge.earned ? `url(#grad-${badge.id})` : "#2a3334"}
          />
          <text
            x="60"
            y="92"
            textAnchor="middle"
            fill={badge.earned ? "#061314" : "#909d9d"}
            fontSize="7.5"
            fontWeight="800"
            letterSpacing="0.8"
          >
            {badge.ribbon}
          </text>
        </svg>
      </div>

      <h3 className="badge-title">{badge.title}</h3>
      <p className="badge-desc">{badge.description}</p>

      <div className="badge-footer">
        {badge.earned && badge.earnedAt ? (
          <>
            <span>ACQUIRED</span>
            <strong>{new Date(badge.earnedAt).toLocaleDateString()}</strong>
          </>
        ) : (
          <>
            <span>STATUS</span>
            <strong style={{ color: "var(--muted)" }}>Not Earned</strong>
          </>
        )}
      </div>
    </div>
  );
}
