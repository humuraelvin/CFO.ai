import clsx from "clsx";

export function Logo({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
        <rect width="64" height="64" rx="14" fill="#0f151d" />
        <rect x="0.5" y="0.5" width="63" height="63" rx="13.5" fill="none" stroke="rgba(255,255,255,0.14)" />
        <path d="M18 40 L28 26 L36 34 L46 20" fill="none" stroke="#7cf5c0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="46" cy="20" r="4.5" fill="#7cf5c0" />
      </svg>
      <span className="font-display text-[19px] leading-none tracking-tight text-fg">
        CFO<span className="text-accent">.ai</span>
      </span>
    </span>
  );
}
