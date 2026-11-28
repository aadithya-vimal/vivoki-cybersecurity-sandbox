"use client";

export function SignalLoader({ label = "Preparing workspace" }: { label?: string }) {
  return (
    <div className="signal-loader-wrap" role="status" aria-live="polite">
      <div className="custom-loader-orb" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="44" height="44" className="custom-loader-svg">
          <defs>
            <linearGradient id="vivokiLoaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#35D5CD" />
              <stop offset="50%" stopColor="#48A9F5" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="rgba(53, 213, 205, 0.16)"
            strokeWidth="2.5"
          />
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="url(#vivokiLoaderGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="64 100"
            className="loader-ring-outer"
          />
          <circle
            cx="32"
            cy="32"
            r="17"
            fill="none"
            stroke="#48A9F5"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="34 74"
            className="loader-ring-inner"
          />
          <path
            d="M32 20 L40 23.5 V31 C40 36.2 36.5 40.3 32 42.5 C27.5 40.3 24 36.2 24 31 V23.5 Z"
            fill="rgba(53, 213, 205, 0.18)"
            stroke="#5ef2ea"
            strokeWidth="1.6"
            className="loader-shield"
          />
        </svg>
      </div>
      <span className="signal-loader-label">{label}</span>
    </div>
  );
}
