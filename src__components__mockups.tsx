import type { ReactNode } from "react";
import { Icon } from "./ui";

export type Variant = "cafe" | "vela" | "treino";

/* Ilustrações simples dos produtos (SVG, sem imagens externas) */
const ArtCafe = (
  <svg viewBox="0 0 120 120" className="h-24 w-24">
    <ellipse cx="60" cy="100" rx="40" ry="7" fill="#ffb347" opacity=".25" />
    <path d="M30 50h56v20a28 28 0 0 1-28 28 28 28 0 0 1-28-28z" fill="#ffb347" />
    <path d="M86 56h6a9 9 0 0 1 0 18h-8" fill="none" stroke="#ffb347" strokeWidth="5" strokeLinecap="round" />
    <path d="M44 38c-5-6 5-10 0-16M60 38c-5-6 5-10 0-16M76 38c-5-6 5-10 0-16" fill="none" stroke="#ffe2b0" strokeWidth="3" strokeLinecap="round" opacity=".7" />
  </svg>
);
const ArtVela = (
  <svg viewBox="0 0 120 120" className="h-24 w-24">
    <rect x="38" y="52" width="44" height="52" rx="8" fill="#c98a4b" />
    <rect x="38" y="52" width="44" height="14" rx="7" fill="#e3b078" />
    <path d="M60 24c9 9 9 18 0 24-9-6-9-15 0-24z" fill="#f2a33a" />
    <path d="M60 36c4 4 4 8 0 11-4-3-4-7 0-11z" fill="#ffe1a0" />
    <path d="M60 48v6" stroke="#2a2420" strokeWidth="2" />
  </svg>
);
const ArtTreino = (
  <svg viewBox="0 0 120 120" className="h-24 w-24">
    <rect x="14" y="48" width="12" height="24" rx="4" fill="#c6ff3d" />
    <rect x="28" y="40" width="14" height="40" rx="5" fill="#c6ff3d" />
    <rect x="42" y="56" width="36" height="8" rx="4" fill="#8aa0c8" />
    <rect x="78" y="40" width="14" height="40" rx="5" fill="#c6ff3d" />
    <rect x="94" y="48" width="12" height="24" rx="4" fill="#c6ff3d" />
  </svg>
);

interface Theme {
  brand: string;
  url: string;
  bg: string;
  fg: string;
  muted: string;
  accent: string;
  accentFg: string;
  artBg: string;
  artRadius: string;
  radius: string;
  name: string;
  meta: string;
  desc: string;
  price: string;
  buy: string;
  art: ReactNode;
}

const THEMES: Record<Variant, Theme> = {
  cafe: {
    brand: "Aurora Café",
    url: "linkforge.app/aurora",
    bg: "linear-gradient(180deg,#1d130e,#120b08)",
    fg: "#fff4e6",
    muted: "rgb(255 244 230 / .62)",
    accent: "#ffb347",
    accentFg: "#2a1606",
    artBg: "radial-gradient(circle at 50% 40%,#5a3418,#24140b 72%)",
    artRadius: "1rem",
    radius: "999px",
    name: "Café Especial Serra Azul",
    meta: "Torra média · 250 g",
    desc: "Notas de chocolate e caramelo, torrado na semana do seu pedido.",
    price: "R$ 42,90",
    buy: "Comprar agora",
    art: ArtCafe,
  },
  vela: {
    brand: "Studio Lume",
    url: "linkforge.app/lume",
    bg: "linear-gradient(180deg,#f7f2ea,#ece3d6)",
    fg: "#2a2420",
    muted: "rgb(42 36 32 / .62)",
    accent: "#2a2420",
    accentFg: "#f7f2ea",
    artBg: "linear-gradient(180deg,#f3d9b8,#e9bf8f)",
    artRadius: "5rem 5rem 0.75rem 0.75rem",
    radius: "0.6rem",
    name: "Vela Aromática Âmbar",
    meta: "Cera vegetal · 220 g",
    desc: "Pavio de algodão e cerca de 40 horas de queima, feita à mão.",
    price: "R$ 64,00",
    buy: "Adicionar ao carrinho",
    art: ArtVela,
  },
  treino: {
    brand: "FitPro Coach",
    url: "linkforge.app/fitpro",
    bg: "linear-gradient(180deg,#0d1226,#080b17)",
    fg: "#f2f6ff",
    muted: "rgb(242 246 255 / .6)",
    accent: "#c6ff3d",
    accentFg: "#0b1200",
    artBg: "linear-gradient(135deg,#1b2a5a,#0c1330)",
    artRadius: "0.35rem",
    radius: "0.3rem",
    name: "Plano de Treino 12 Semanas",
    meta: "Treinos em casa · vídeo-aulas",
    desc: "Rotina completa com acompanhamento e ajustes semanais.",
    price: "R$ 97,00",
    buy: "Quero começar",
    art: ArtTreino,
  },
};

/** Tela de página de vendas (decorativa, por isso aria-hidden). */
export function Phone({ variant, loading = false }: { variant: Variant; loading?: boolean }) {
  const t = THEMES[variant];
  return (
    <div
      aria-hidden="true"
      className="relative w-[230px] rounded-[2.4rem] border border-white/15 bg-[#050507] p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]"
    >
      <div className="relative overflow-hidden rounded-[1.9rem]" style={{ background: t.bg, color: t.fg }}>
        <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black/85" />
        <div className="px-3.5 pt-8">
          <div className="flex items-center justify-between rounded-full px-2.5 py-1 text-[8px]" style={{ background: "rgb(128 128 128 / .16)", color: t.muted }}>
            <span className="truncate">{t.url}</span>
            <span>•••</span>
          </div>
          {loading && (
            <div className="mt-1 h-0.5 overflow-hidden rounded" style={{ background: "rgb(128 128 128 / .2)" }}>
              <div className="animate-load h-full w-1/3" style={{ background: t.accent }} />
            </div>
          )}
        </div>
        <div className="px-3.5 pb-4 pt-3">
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em]" style={{ color: variant === "vela" ? t.muted : t.accent }}>
            {t.brand}
          </p>
          <div className="mt-2 flex h-[132px] items-center justify-center" style={{ background: t.artBg, borderRadius: t.artRadius }}>
            {t.art}
          </div>
          <p className="mt-3 font-display text-[15px] font-semibold leading-tight">{t.name}</p>
          <p className="mt-0.5 text-[10px]" style={{ color: t.muted }}>{t.meta}</p>
          <p className="mt-2 text-[10.5px] leading-snug" style={{ color: t.muted }}>{t.desc}</p>
          <p className="mt-3 font-display text-[22px] font-semibold">{t.price}</p>
          <div className="mt-2.5 flex h-9 items-center justify-center text-[11px] font-semibold" style={{ background: t.accent, color: t.accentFg, borderRadius: t.radius }}>
            {t.buy}
          </div>
          <div className="mt-2 flex h-9 items-center justify-center gap-1.5 text-[11px] font-semibold" style={{ background: "#25D366", color: "#04210f", borderRadius: t.radius }}>
            <Icon name="chat" className="h-3.5 w-3.5" /> Falar no WhatsApp
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-[2.4rem] bg-[linear-gradient(115deg,rgba(255,255,255,0.14),transparent_35%)]" />
    </div>
  );
}

function Chip({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`absolute z-20 hidden items-center gap-2 rounded-2xl border border-white/10 bg-ink-2/85 px-3 py-2 text-xs text-white/85 shadow-xl backdrop-blur-md md:flex ${className}`}>
      {children}
    </div>
  );
}

/** Palco 3D do hero: três telas em leque, flutuando, com elementos de interface ao redor. */
export function HeroStage() {
  return (
    <div className="relative mx-auto h-[560px] w-full max-w-[600px] sm:h-[590px]" aria-hidden="true">
      <div className="ring animate-orbit absolute left-1/2 top-1/2 hidden h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 opacity-70 md:block" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(closest-side, rgb(255 122 89 / .22), transparent)" }} />

      <div className="absolute left-0 top-16 z-0 hidden sm:block [transform:perspective(1100px)_rotateY(24deg)_rotateZ(-5deg)_scale(0.92)]">
        <div className="animate-float-rev"><Phone variant="vela" /></div>
      </div>
      <div className="absolute right-0 top-16 z-0 hidden sm:block [transform:perspective(1100px)_rotateY(-24deg)_rotateZ(5deg)_scale(0.92)]">
        <div className="animate-float-rev [animation-delay:-3s]"><Phone variant="treino" /></div>
      </div>
      <div className="absolute left-1/2 top-3 z-10 -ml-[115px]">
        <div className="animate-float"><Phone variant="cafe" loading /></div>
      </div>

      <Chip className="animate-float right-0 top-6">
        <span className="h-2 w-2 rounded-full bg-aqua" /> Página publicada
      </Chip>
      <Chip className="animate-float-rev bottom-24 left-0">
        <Icon name="chat" className="h-4 w-4 text-[#25D366]" /> Novo clique no WhatsApp
      </Chip>
      <Chip className="animate-float [animation-delay:-2s] bottom-10 right-2">
        <Icon name="chart" className="h-4 w-4 text-gold" /> 128 visitas hoje
      </Chip>
    </div>
  );
}
