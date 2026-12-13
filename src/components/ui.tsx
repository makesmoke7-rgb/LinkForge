import Link from "next/link";
import type { ReactNode } from "react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="lf-g" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffc56b" />
            <stop offset="1" stopColor="#ff4d8d" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#lf-g)" />
        <g transform="rotate(-45 16 16)" fill="none" stroke="#12090a" strokeWidth="2.6" strokeLinecap="round">
          <rect x="6.5" y="12" width="11" height="8" rx="4" />
          <rect x="14.5" y="12" width="11" height="8" rx="4" />
        </g>
      </svg>
      <span className="font-display text-[15px] font-semibold uppercase tracking-[0.14em]">
        Link<span className="text-forge">forge</span>
      </span>
    </span>
  );
}

export type IconName =
  | "layout" | "sliders" | "chat" | "link" | "card"
  | "globe" | "chart" | "layers" | "send" | "check" | "arrow";

const PATHS: Record<IconName, ReactNode> = {
  layout: (<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 9h18M9 21V9" /></>),
  sliders: (<><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>),
  chat: <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12z" />,
  link: (<><path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1l-1.1 1.1" /><path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.1-1.1" /></>),
  card: (<><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M2 10h20M6 15h4" /></>),
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  layers: (<><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></>),
  send: (<><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></>),
  check: <path d="M5 12l5 5L20 7" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

// Link que vira botão desabilitado quando a rota ainda não existe (sem telas falsas).
export function CtaLink({
  href,
  className = "",
  children,
}: {
  href: string | null;
  className?: string;
  children: ReactNode;
}) {
  if (!href) {
    return (
      <button type="button" disabled aria-disabled="true" className={`${className} cursor-not-allowed opacity-50`}>
        {children}
      </button>
    );
  }
  if (href.startsWith("/")) {
    return <Link href={href} className={className}>{children}</Link>;
  }
  return <a href={href} className={className}>{children}</a>;
}
