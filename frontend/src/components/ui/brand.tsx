import Image from "next/image";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-lockup">
      <Image src="/brand/mark.svg" alt="" width={compact ? 31 : 36} height={compact ? 31 : 36} priority />
      {!compact && (
        <span className="brand-wordmark">
          <strong>VIVOKI</strong>
          <small>CYBERSECURITY</small>
        </span>
      )}
    </div>
  );
}
