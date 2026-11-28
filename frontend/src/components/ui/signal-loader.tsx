export function SignalLoader({ label = "Preparing workspace" }: { label?: string }) {
  return (
    <div className="signal-loader-wrap" role="status" aria-live="polite">
      <span className="signal-loader" aria-hidden="true">
        <i /><i /><i />
      </span>
      <span className="signal-loader-label">{label}</span>
    </div>
  );
}
