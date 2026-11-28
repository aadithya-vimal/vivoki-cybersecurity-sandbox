import Image from "next/image";

export function Brand({ compact = false }: { compact?: boolean }) {
  const size = compact ? 32 : 38;
  return (
    <div className="brand-lockup">
      <Image
        src="/brand/logo.png"
        alt="Vivoki"
        width={size}
        height={size}
        priority
        style={{ borderRadius: 10, objectFit: "contain" }}
      />
      {!compact && (
        <span className="brand-wordmark">
          <strong>VIVOKI</strong>
          <small>CYBERSECURITY</small>
        </span>
      )}
    </div>
  );
}
