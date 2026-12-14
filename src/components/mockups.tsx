
"use client";

import { useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Icon } from "./ui";

export type Variant = "cafe" | "vela" | "treino";

const ArtCafe = (
  <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
    <ellipse cx="120" cy="151" rx="67" ry="10" fill="#000" opacity=".3" />
    <ellipse cx="120" cy="140" rx="52" ry="9" fill="#d89b54" opacity=".45" />
    <path d="M72 65h96v59c0 17-14 29-31 29h-34c-17 0-31-12-31-29z" fill="#b66c35" />
    <path d="M168 78h12c17 0 22 31 3 39h-15" fill="none" stroke="#d99a5b" strokeWidth="12" strokeLinecap="round" />
    <path d="M79 72h82v49c0 15-11 25-27 25h-28c-16 0-27-10-27-25z" fill="#f0c18a" />
    <ellipse cx="120" cy="72" rx="41" ry="10" fill="#fff0d9" />
    <ellipse cx="120" cy="73" rx="33" ry="6" fill="#63371f" />
    <ellipse cx="120" cy="73" rx="22" ry="3.5" fill="#a66b3e" />
    <path d="M94 43c-9-12 9-16 1-29M120 42c-9-12 9-16 1-29M146 43c-9-12 9-16 1-29" fill="none" stroke="#fff0d9" strokeWidth="4" strokeLinecap="round" opacity=".7" />
    <path d="M90 105h60" stroke="#8c4b26" strokeWidth="2" opacity=".45" />
    <text x="120" y="119" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#693c24" letterSpacing="2">AURORA</text>
    <text x="120" y="131" textAnchor="middle" fontSize="6" fill="#693c24" letterSpacing="1.5">CAFÉ ESPECIAL</text>
    <circle cx="53" cy="137" r="7" fill="#d9a16a" />
    <circle cx="187" cy="132" r="5" fill="#e8bd87" />
    <circle cx="195" cy="144" r="3" fill="#d9a16a" />
  </svg>
);

const ArtVela = (
  <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
    <ellipse cx="120" cy="151" rx="54" ry="9" fill="#8e6848" opacity=".22" />
    <path d="M115 45c-20-22 4-34 7-46 16 18 21 34 7 48-4 4-10 4-14-2z" fill="#d98737" />
    <path d="M121 44c-9-11 2-18 5-25 8 13 8 21 1 27-2 2-4 1-6-2z" fill="#ffe3a4" />
    <rect x="76" y="65" width="88" height="83" rx="15" fill="#b77b4e" />
    <path d="M76 78c0-8 7-13 15-13h58c8 0 15 5 15 13v9H76z" fill="#d9a578" />
    <rect x="84" y="91" width="72" height="45" rx="5" fill="#ead7bd" />
    <text x="120" y="108" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#71513b" letterSpacing="2">STUDIO</text>
    <text x="120" y="120" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#71513b" letterSpacing="1">LUME</text>
    <path d="M93 128h54" stroke="#b28b69" strokeWidth="1" />
    <path d="M88 72h64" stroke="#f4d5b3" strokeWidth="2" opacity=".7" />
    <path d="M87 82v49" stroke="#f8d9b8" strokeWidth="2" opacity=".25" />
    <circle cx="65" cy="132" r="4" fill="#d5a16d" opacity=".7" />
    <circle cx="178" cy="125" r="6" fill="#d5a16d" opacity=".55" />
  </svg>
);

const ArtTreino = (
  <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
    <ellipse cx="120" cy="148" rx="79" ry="10" fill="#000" opacity=".3" />
    <path d="M43 111 83 42l28 16-40 69z" fill="#c6ff3d" opacity=".12" />
    <path d="M198 62 157 132l-28-16 41-70z" fill="#c6ff3d" opacity=".12" />
    <rect x="41" y="75" width="19" height="47" rx="6" fill="#c6ff3d" />
    <rect x="61" y="61" width="20" height="75" rx="6" fill="#a8e52d" />
    <rect x="80" y="91" width="80" height="13" rx="6" fill="#d5e2f1" />
    <rect x="159" y="61" width="20" height="75" rx="6" fill="#a8e52d" />
    <rect x="180" y="75" width="19" height="47" rx="6" fill="#c6ff3d" />
    <path d="M48 82h5v32h-5zM68 68h5v60h-5zM166 68h5v60h-5zM186 82h5v32h-5z" fill="#fff" opacity=".25" />
    <text x="120" y="37" textAnchor="middle" fontSize="10" fill="#c6ff3d" fontWeight="bold" letterSpacing="4">FITPRO</text>
    <path d="M94 126h52" stroke="#c6ff3d" strokeWidth="2" opacity=".7" />
    <circle cx="120" cy="126" r="3" fill="#c6ff3d" />
  </svg>
);

interface Theme {
  brand: string; url: string; bg: string; fg: string; muted: string;
  accent: string; accentFg: string; artBg: string; artRadius: string;
  radius: string; name: string; meta: string; desc: string;
  price: string; buy: string; art: ReactNode;
}

const THEMES: Record<Variant, Theme> = {
  cafe: {
    brand: "Aurora Café", url: "auroracafe.com.br",
    bg: "linear-gradient(160deg,#24170f,#100b08)",
    fg: "#fff4e6", muted: "rgb(255 244 230 / .62)",
    accent: "#ffb347", accentFg: "#2a1606",
    artBg: "radial-gradient(ellipse at 50% 45%,#80502c,#352012 72%)",
    artRadius: "1.2rem", radius: "999px",
    name: "Café Especial Serra Azul", meta: "Torra média · 250 g",
    desc: "Notas de chocolate e caramelo, torrado na semana do seu pedido.",
    price: "R$ 42,90", buy: "Comprar agora", art: ArtCafe,
  },
  vela: {
    brand: "Studio Lume", url: "studiolume.com.br",
    bg: "linear-gradient(160deg,#faf5ed,#e9dfd1)",
    fg: "#2a2420", muted: "rgb(42 36 32 / .62)",
    accent: "#2a2420", accentFg: "#f7f2ea",
    artBg: "radial-gradient(ellipse at 50% 45%,#f6dfc3,#d6b18b)",
    artRadius: "1.2rem", radius: "0.7rem",
    name: "Vela Aromática Âmbar", meta: "Cera vegetal · 220 g",
    desc: "Pavio de algodão e cerca de 40 horas de queima, feita à mão.",
    price: "R$ 64,00", buy: "Adicionar ao carrinho", art: ArtVela,
  },
  treino: {
    brand: "FitPro Coach", url: "fitpro.com.br",
    bg: "linear-gradient(160deg,#111a36,#070b18)",
    fg: "#f2f6ff", muted: "rgb(242 246 255 / .6)",
    accent: "#c6ff3d", accentFg: "#0b1200",
    artBg: "radial-gradient(ellipse at 50% 45%,#283e6b,#0b1530)",
    artRadius: "1.2rem", radius: "0.4rem",
    name: "Plano de Treino 12 Semanas", meta: "Treinos em casa · vídeo-aulas",
    desc: "Rotina completa com acompanhamento e ajustes semanais.",
    price: "R$ 97,00", buy: "Quero começar", art: ArtTreino,
  },
};

export function Phone({ variant, loading = false }: { variant: Variant; loading?: boolean }) {
  const t = THEMES[variant];

  return (
    <div
      aria-hidden="true"
      className="group relative w-[230px] rounded-[2.5rem] border border-white/20 bg-[#09090d] p-[7px] shadow-[0_35px_90px_-28px_rgba(0,0,0,.95)] transition duration-500 hover:-translate-y-2 hover:shadow-[0_45px_100px_-28px_rgba(139,92,246,.3)]"
    >
      <div className="relative overflow-hidden rounded-[2rem]" style={{ background: t.bg, color: t.fg }}>
        <div className="absolute left-1/2 top-2 z-20 h-[17px] w-[68px] -translate-x-1/2 rounded-full border border-white/10 bg-black" />
        <div className="px-3.5 pt-8">
          <div className="flex items-center justify-between rounded-full border border-white/5 px-2.5 py-1.5 text-[8px]" style={{ background: "rgb(128 128 128 / .12)", color: t.muted }}>
            <span className="truncate">{t.url}</span><span>•••</span>
          </div>
          {loading && <div className="mt-1 h-[2px] overflow-hidden rounded-full bg-white/10"><div className="animate-load h-full w-1/3" style={{ background: t.accent }} /></div>}
        </div>
        <div className="px-3.5 pb-4 pt-4">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: variant === "vela" ? t.muted : t.accent }}>{t.brand}</p>
            <span className="text-[8px] opacity-50">MENU ☰</span>
          </div>
          <div className="relative mt-3 flex h-[145px] items-center justify-center overflow-hidden border border-black/5 shadow-inner" style={{ background: t.artBg, borderRadius: t.artRadius }}>
            <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/20" />
            <div className="relative z-10 h-full w-full p-2 transition duration-700 group-hover:scale-105">{t.art}</div>
            <span className="absolute bottom-2 right-2 rounded-full border border-white/15 bg-black/20 px-2 py-1 text-[7px] text-white/80 backdrop-blur-sm">DESTAQUE</span>
          </div>
          <p className="mt-4 font-display text-[15px] font-bold leading-tight">{t.name}</p>
          <p className="mt-1 text-[9px]" style={{ color: t.muted }}>{t.meta}</p>
          <p className="mt-2 text-[10px] leading-relaxed" style={{ color: t.muted }}>{t.desc}</p>
          <div className="mt-3 flex items-end justify-between">
            <div><p className="text-[8px] opacity-50">PREÇO ESPECIAL</p><p className="mt-0.5 font-display text-[22px] font-bold">{t.price}</p></div>
            <span className="mb-1 text-[8px] opacity-60">★★★★★</span>
          </div>
          <div className="mt-3 flex h-9 items-center justify-center text-[10px] font-bold shadow-lg transition duration-300 group-hover:brightness-110" style={{ background: t.accent, color: t.accentFg, borderRadius: t.radius }}>{t.buy}</div>
          <div className="mt-2 flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-[10px] font-bold text-[#04210f]"><Icon name="chat" className="h-3.5 w-3.5" />Falar no WhatsApp</div>
          <p className="mt-3 text-center text-[7px] opacity-35">PÁGINA DEMONSTRATIVA</p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-[2.5rem] bg-[linear-gradient(115deg,rgba(255,255,255,0.18),transparent_28%,transparent_75%,rgba(255,255,255,0.04))]" />
      <div className="pointer-events-none absolute -inset-px rounded-[2.5rem] border border-white/10" />
    </div>
  );
}

/* CENA 3D REAL */
function Hologram() {
  const core = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const ringC = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (core.current) {
      core.current.rotation.y += delta * 0.22;
      core.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.16;
    }
    if (ringA.current) ringA.current.rotation.z += delta * 0.22;
    if (ringB.current) ringB.current.rotation.x += delta * 0.16;
    if (ringC.current) ringC.current.rotation.y -= delta * 0.18;
  });

  return (
    <group>
      <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.25}>
        <mesh ref={core}>
          <icosahedronGeometry args={[1.05, 4]} />
          <meshPhysicalMaterial
            color="#9d65ff"
            emissive="#5720b5"
            emissiveIntensity={1.25}
            roughness={0.16}
            metalness={0.65}
            wireframe
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh scale={0.78}>
          <icosahedronGeometry args={[1, 3]} />
          <meshPhysicalMaterial
            color="#d7b8ff"
            emissive="#8b35ff"
            emissiveIntensity={1.7}
            roughness={0.12}
            metalness={0.4}
            transparent
            opacity={0.22}
          />
        </mesh>
        <mesh scale={0.38}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#e7d5ff" />
        </mesh>
      </Float>

      <mesh ref={ringA} rotation={[0.9, 0.25, 0]}>
        <torusGeometry args={[1.55, 0.012, 8, 120]} />
        <meshBasicMaterial color="#bd8cff" transparent opacity={0.8} />
      </mesh>
      <mesh ref={ringB} rotation={[1.35, 0.8, 0.5]}>
        <torusGeometry args={[1.85, 0.008, 8, 120]} />
        <meshBasicMaterial color="#7e42ff" transparent opacity={0.65} />
      </mesh>
      <mesh ref={ringC} rotation={[0.25, 1.2, 1]}>
        <torusGeometry args={[1.3, 0.009, 8, 120]} />
        <meshBasicMaterial color="#e1c6ff" transparent opacity={0.55} />
      </mesh>

      <Sparkles count={65} scale={4.8} size={2.2} speed={0.28} color="#c9a2ff" />
      <pointLight position={[0, 0, 0]} color="#a45cff" intensity={3} distance={5} />
      <pointLight position={[2, 1, 2]} color="#6030ff" intensity={2} distance={5} />
      <pointLight position={[-2, -1, -1]} color="#e0b4ff" intensity={1.5} distance={4} />
    </group>
  );
}

function Chip({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`absolute z-30 hidden items-center gap-2 rounded-2xl border border-violet-300/20 bg-[#110b20]/85 px-3 py-2.5 text-xs text-white/90 shadow-[0_12px_40px_rgba(139,92,246,.16)] backdrop-blur-xl md:flex ${className}`}>
      {children}
    </div>
  );
}

export function HeroStage() {
  return (
    <div className="hero-stage relative mx-auto h-[560px] w-full max-w-[600px] sm:h-[590px]" aria-hidden="true">
      {/* Luz ambiente */}
      <div className="pointer-events-none absolute left-1/2 top-[42%] h-[390px] w-[390px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[100px]" />

      {/* Canvas WebGL: esfera, órbitas e partículas */}
      <div className="pointer-events-none absolute left-1/2 top-[39%] z-0 h-[370px] w-[370px] -translate-x-1/2 -translate-y-1/2 sm:h-[440px] sm:w-[440px]">
        <Canvas
          dpr={[1, 1.35]}
          camera={{ position: [0, 0, 6], fov: 42 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        >
          <ambientLight intensity={0.7} />
          <Hologram />
        </Canvas>
      </div>

      {/* Reflexo inferior */}
      <div className="pointer-events-none absolute left-1/2 top-[75%] h-20 w-[75%] -translate-x-1/2 rounded-full bg-violet-500/20 blur-[55px]" />

      {/* Celular esquerdo */}
      <div className="hero-device hero-device-left absolute left-0 top-16 z-10 hidden sm:block">
        <div className="animate-float-rev">
          <Phone variant="vela" />
        </div>
      </div>

      {/* Celular direito */}
      <div className="hero-device hero-device-right absolute right-0 top-16 z-10 hidden sm:block">
        <div className="animate-float-rev [animation-delay:-3s]">
          <Phone variant="treino" />
        </div>
      </div>

      {/* Celular principal */}
      <div className="hero-device hero-device-center absolute left-1/2 top-3 z-20 -ml-[115px]">
        <div className="animate-float">
          <Phone variant="cafe" loading />
        </div>
      </div>

      <Chip className="animate-float right-0 top-6">
        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.8)]" />
        Página publicada
      </Chip>

      <Chip className="animate-float-rev bottom-24 left-0">
        <Icon name="chat" className="h-4 w-4 text-[#25D366]" />
        WhatsApp conectado
      </Chip>

      <Chip className="animate-float bottom-10 right-2 [animation-delay:-2s]">
        <Icon name="chart" className="h-4 w-4 text-violet-300" />
        Acompanhe seus resultados
      </Chip>
    </div>
  );
}
