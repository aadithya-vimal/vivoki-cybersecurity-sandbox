export function SeverityPill({ value }: { value: string }) {
  const tone = value.toLowerCase().replace(/[^a-z]/g, "");
  return <span className={`severity-pill severity-${tone}`}>{value}</span>;
}
