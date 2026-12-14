
"use client";

import { useMemo, useState } from "react";

type Page = {
  id: string;
  title: string;
};

type View = {
  page_id: string;
  viewed_at: string;
};

type Period = "today" | "7d" | "30d";

export default function Analytics({
  pages,
  views,
}: {
  pages: Page[];
  views: View[];
}) {
  const [period, setPeriod] = useState<Period>("7d");

  const analytics = useMemo(() => {
    const now = new Date();
    const start = new Date(now);

    if (period === "today") {
      start.setHours(0, 0, 0, 0);
    } else {
      start.setDate(now.getDate() - (period === "7d" ? 6 : 29));
      start.setHours(0, 0, 0, 0);
    }

    const filtered = views.filter((view) => {
      const date = new Date(view.viewed_at);
      return date >= start && date <= now;
    });

    const days = period === "today" ? 24 : period === "7d" ? 7 : 30;

    const points = Array.from({ length: days }, (_, index) => {
      const date = new Date(start);

      if (period === "today") {
        date.setHours(index, 0, 0, 0);
      } else {
        date.setDate(start.getDate() + index);
      }

      const count = filtered.filter((view) => {
        const viewed = new Date(view.viewed_at);

        if (period === "today") {
          return viewed.getHours() === index &&
            viewed.toDateString() === now.toDateString();
        }

        return viewed.toDateString() === date.toDateString();
      }).length;

      return {
        label: period === "today"
          ? `${String(index).padStart(2, "0")}h`
          : `${date.getDate()}/${date.getMonth() + 1}`,
        count,
      };
    });

    const ranking = pages
      .map((page) => ({
        ...page,
        count: filtered.filter((view) => view.page_id === page.id).length,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total: filtered.length,
      points,
      ranking,
      peak: Math.max(...points.map((point) => point.count), 1),
    };
  }, [pages, views, period]);

  const max = analytics.peak;
  const width = 700;
  const height = 220;
  const padding = 12;

  const coordinates = analytics.points.map((point, index) => {
    const x = padding + (index / Math.max(analytics.points.length - 1, 1)) *
      (width - padding * 2);
    const y = height - padding -
      (point.count / max) * (height - padding * 2);

    return { x, y };
  });

  const line = coordinates
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const area = `${line} L ${width - padding} ${height} L ${padding} ${height} Z`;

  const periods: { value: Period; label: string }[] = [
    { value: "today", label: "Hoje" },
    { value: "7d", label: "7 dias" },
    { value: "30d", label: "30 dias" },
  ];

  return (
    <section className="relative mt-12 overflow-hidden rounded-[30px] border border-violet-400/20 bg-[#0c0915] p-5 shadow-[0_25px_100px_rgba(76,29,149,.12)] md:p-8">
      <style>{`
        @keyframes forge-pulse {
          0%, 100% { opacity: .45; transform: scale(.96); }
          50% { opacity: .9; transform: scale(1.04); }
        }

        @keyframes forge-draw {
          from { stroke-dashoffset: 1200; }
          to { stroke-dashoffset: 0; }
        }

        @keyframes forge-rise {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .forge-pulse {
          animation: forge-pulse 5s ease-in-out infinite;
        }

        .forge-line {
          stroke-dasharray: 1200;
          animation: forge-draw 1.5s ease forwards;
        }

        .forge-rise {
          animation: forge-rise .55s ease both;
        }

        @media (prefers-reduced-motion: reduce) {
          .forge-pulse, .forge-line, .forge-rise {
            animation: none !important;
          }
        }
      `}</style>

      <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-violet-700/15 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-fuchsia-700/10 blur-[100px]" />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.28em] text-violet-300">
              <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_#a78bfa]" />
              LINKFORGE INTELLIGENCE
            </div>

            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white md:text-3xl">
              FORGE <span className="text-violet-400">ANALYTICS</span>
            </h2>

            <p className="mt-2 text-sm text-white/40">
              O comportamento das suas páginas em tempo real.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2 text-xs text-emerald-300">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Dados registrados
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <div className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-[#241342] via-[#171027] to-[#100c19] p-6">
            <div className="forge-pulse pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-violet-300/20" />

            <div className="relative flex items-center justify-between">
              <span className="text-xs font-medium text-violet-200/70">
                VISUALIZAÇÕES
              </span>
              <span className="text-xs text-white/30">Período selecionado</span>
            </div>

            <div className="relative mt-7 flex items-end gap-3">
              <span className="text-6xl font-semibold tracking-tighter text-white md:text-7xl">
                {analytics.total.toLocaleString("pt-BR")}
              </span>
              <span className="mb-2 text-sm text-violet-300">acessos</span>
            </div>

            <p className="relative mt-4 text-xs text-white/40">
              Total de carregamentos registrados no período.
            </p>

            <div className="relative mt-7 h-px bg-gradient-to-r from-violet-400/50 via-fuchsia-400/20 to-transparent" />
            <div className="relative mt-4 flex items-center justify-between text-xs text-white/45">
              <span>{pages.length} páginas cadastradas</span>
              <span>LINKFORGE CORE</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
            <div className="text-xs font-semibold uppercase tracking-[.18em] text-white/45">
              Período de análise
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {periods.map((item) => (
                <button
                  key={item.value}
                  onClick={() => setPeriod(item.value)}
                  className={`rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                    period === item.value
                      ? "border-violet-400/40 bg-violet-500/20 text-white shadow-[0_0_25px_rgba(139,92,246,.12)]"
                      : "border-white/[0.08] bg-white/[0.025] text-white/45 hover:border-violet-400/30 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-7 rounded-xl border border-violet-400/10 bg-violet-400/[0.04] p-4">
              <div className="text-[10px] uppercase tracking-[.2em] text-violet-300/60">
                Média por intervalo
              </div>
              <div className="mt-2 text-3xl font-semibold text-white">
                {(analytics.total / analytics.points.length).toFixed(1)}
              </div>
              <div className="mt-1 text-xs text-white/35">
                Visualizações por {period === "today" ? "hora" : "dia"}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#100c19]/80 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">Fluxo de visualizações</h3>
              <p className="mt-1 text-xs text-white/35">
                Distribuição dos acessos no período.
              </p>
            </div>
            <span className="rounded-lg border border-violet-400/15 bg-violet-400/[0.06] px-3 py-1.5 text-[10px] uppercase tracking-wider text-violet-300">
              {period === "today" ? "24 horas" : period === "7d" ? "7 dias" : "30 dias"}
            </span>
          </div>

          <div className="mt-6 overflow-hidden">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label="Gráfico de visualizações por intervalo"
            >
              <defs>
                <linearGradient id="forgeArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity=".35" />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
                </linearGradient>
                <filter id="forgeGlow">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {[0, 1, 2, 3].map((lineIndex) => {
                const y = padding + lineIndex * ((height - padding * 2) / 3);
                return (
                  <line
                    key={lineIndex}
                    x1={padding}
                    x2={width - padding}
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,.07)"
                    strokeDasharray="4 7"
                  />
                );
              })}

              <path d={area} fill="url(#forgeArea)" />

              <path
                d={line}
                fill="none"
                stroke="#a78bfa"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#forgeGlow)"
                className="forge-line"
              />

              {coordinates.map((point, index) => (
                <circle
                  key={index}
                  cx={point.x}
                  cy={point.y}
                  r={analytics.points.length > 15 ? 2 : 3.5}
                  fill="#ddd6fe"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>

          <div className="mt-3 flex justify-between gap-2 overflow-hidden text-[10px] text-white/30">
            {analytics.points
              .filter((_, index) =>
                period === "today"
                  ? index % 4 === 0
                  : period === "7d"
                    ? true
                    : index % 5 === 0
              )
              .map((point, index) => (
                <span key={`${point.label}-${index}`}>{point.label}</span>
              ))}
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#100c19]/80 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">Páginas em destaque</h3>
              <p className="mt-1 text-xs text-white/35">
                Ranking por visualizações no período.
              </p>
            </div>
            <span className="text-[10px] uppercase tracking-[.2em] text-violet-300/60">
              TOP PAGES
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {analytics.ranking.length === 0 ? (
              <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-center text-sm text-white/40">
                Nenhuma página cadastrada ainda.
              </p>
            ) : (
              analytics.ranking.slice(0, 5).map((page, index) => (
                <div
                  key={page.id}
                  className="forge-rise flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.025] p-4"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/[0.08] text-sm font-bold text-violet-300">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">
                      {page.title}
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400"
                        style={{
                          width: `${analytics.ranking[0].count
                            ? (page.count / analytics.ranking[0].count) * 100
                            : 0}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="text-lg font-semibold text-white">
                      {page.count.toLocaleString("pt-BR")}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-white/30">
                      acessos
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-[10px] leading-5 text-white/25">
          Os dados representam carregamentos registrados no Supabase.
          Não representam visitantes únicos.
        </p>
      </div>
    </section>
  );
}
