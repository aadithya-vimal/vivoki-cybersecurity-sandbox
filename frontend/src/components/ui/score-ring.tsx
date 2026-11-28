export function ScoreRing({ value, size = 112 }: { value: number; size?: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(value, 100)) / 100) * circumference;
  return (
    <svg className="score-ring" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Score ${value} out of 100`}>
      <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--line-strong)" strokeWidth="7" />
      <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 50 50)" className="score-ring-progress" />
      <text x="50" y="48" textAnchor="middle" className="score-ring-value">{Math.round(value)}</text>
      <text x="50" y="63" textAnchor="middle" className="score-ring-label">/ 100</text>
    </svg>
  );
}
