
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { sair } from "./actions";
import ListaPaginas from "./lista-paginas";
import Analytics from "./analytics";

export const metadata: Metadata = {
  title: "Dashboard — LINKFORGE",
  robots: { index: false },
};

type Activity = {
  id: string;
  page_title: string;
  action: string;
  created_at: string;
};

function Icon({
  name,
}: {
  name:
    | "layers"
    | "check"
    | "file"
    | "plus"
    | "arrow"
    | "sparkles"
    | "clock"
    | "edit"
    | "globe"
    | "trash";
}) {
  const paths = {
    layers: (
      <>
        <path d="m12 2 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5" />
        <path d="m3 17 9 5 9-5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
    plus: <path d="M12 5v14m-7-7h14" />,
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    sparkles: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" />
        <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    edit: (
      <>
        <path d="m16 4 4 4" />
        <path d="M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
        <path d="M10 11v5m4-5v5" />
      </>
    ),
  };

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function activityInfo(action: string) {
  const info: Record<string, { title: string; description: string; color: string; icon: "plus" | "edit" | "globe" | "trash" }> = {
    created: {
      title: "Página criada",
      description: "Um novo modelo foi adicionado.",
      color: "text-violet-300 bg-violet-400/10 border-violet-400/20",
      icon: "plus",
    },
    edited: {
      title: "Página editada",
      description: "As informações da página foram atualizadas.",
      color: "text-sky-300 bg-sky-400/10 border-sky-400/20",
      icon: "edit",
    },
    published: {
      title: "Página publicada",
      description: "Sua página está disponível online.",
      color: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
      icon: "globe",
    },
    unpublished: {
      title: "Página despublicada",
      description: "A página deixou de ficar disponível publicamente.",
      color: "text-amber-300 bg-amber-400/10 border-amber-400/20",
      icon: "globe",
    },
    deleted: {
      title: "Página excluída",
      description: "Uma página foi removida da sua conta.",
      color: "text-rose-300 bg-rose-400/10 border-rose-400/20",
      icon: "trash",
    },
  };

  return info[action] ?? {
    title: "Atividade registrada",
    description: "Uma ação foi realizada na sua conta.",
    color: "text-white/60 bg-white/5 border-white/10",
    icon: "clock" as const,
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: isAdmin } = await supabase.rpc(
    "is_current_user_admin"
  );

  const { data: pages } = await supabase
    .from("pages")
    .select("id, title, slug, price, published")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const lista = pages ?? [];
  const total = lista.length;
  const publicadas = lista.filter((page) => page.published).length;
  const rascunhos = total - publicadas;
  const primeiroNome = user.email?.split("@")[0] ?? "criador";

  let views: { page_id: string; viewed_at: string }[] = [];

  if (lista.length > 0) {
    const pageIds = lista.map((page) => page.id);

    const dataLimite = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data: viewData, error: viewError } = await supabase
      .from("page_views")
      .select("page_id, viewed_at")
      .in("page_id", pageIds)
      .gte("viewed_at", dataLimite)
      .order("viewed_at", { ascending: true });

    if (viewError) {
      console.error("Erro ao carregar Analytics:", viewError.message);
    } else {
      views = viewData ?? [];
    }
  }

  // Busca as últimas atividades do usuário autenticado.
  const { data: activityData, error: activityError } = await supabase
    .from("page_activity")
    .select("id, page_title, action, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(8);

  if (activityError) {
    console.error("Erro ao carregar atividades:", activityError.message);
  }

  const activities: Activity[] = activityData ?? [];

  return (
    <div className="dashboard-shell relative min-h-screen overflow-hidden">
      <style>{`
        @keyframes dash-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        @keyframes dash-glow {
          0%, 100% { opacity: .35; }
          50% { opacity: .8; }
        }

        @keyframes dash-enter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .dash-enter {
          animation: dash-enter .65s ease both;
        }

        .dash-delay-1 { animation-delay: .12s; }
        .dash-delay-2 { animation-delay: .22s; }
        .dash-delay-3 { animation-delay: .32s; }

        .dash-float {
          animation: dash-float 7s ease-in-out infinite;
        }

        .dash-glow {
          animation: dash-glow 5s ease-in-out infinite;
        }

        .dash-card {
          background: linear-gradient(145deg, rgba(25,18,43,.88), rgba(10,9,19,.92));
          border: 1px solid rgba(177,130,255,.14);
          box-shadow: 0 15px 50px rgba(0,0,0,.18);
          transition: transform .3s ease, border-color .3s ease, box-shadow .3s ease;
        }

        .dash-card:hover {
          transform: translateY(-4px);
          border-color: rgba(177,130,255,.38);
          box-shadow: 0 18px 55px rgba(116,60,220,.13);
        }

        .dash-grid {
          background-image:
            linear-gradient(rgba(168,120,255,.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(168,120,255,.045) 1px, transparent 1px);
          background-size: 42px 42px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }

        @media (prefers-reduced-motion: reduce) {
          .dash-enter, .dash-float, .dash-glow {
            animation: none !important;
          }

          .dash-card {
            transition: none;
          }
        }
      `}</style>

      <div className="dash-grid pointer-events-none absolute inset-0" />

      <div className="pointer-events-none absolute -top-48 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[130px]" />

      <div className="dash-glow pointer-events-none absolute right-[-150px] top-[500px] h-[350px] w-[350px] rounded-full bg-violet-600/10 blur-[110px]" />

      <header className="relative z-10 border-b border-white/[0.07] bg-black/30 backdrop-blur-2xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 md:px-8">
          <Link href="/" className="transition-opacity hover:opacity-80">
            <Logo />
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-violet-400/15 bg-violet-400/[0.06] px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.8)]" />
              <span className="text-xs text-white/60">
                Sistema online
              </span>
            </div>

            <div className="hidden max-w-[190px] truncate text-sm text-white/45 sm:block">
              {user.email}
            </div>

            <form action={sair}>
              <button
                type="submit"
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white/70 transition hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-white"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-10 md:px-8 md:pt-14">
        <section className="dash-enter relative overflow-hidden rounded-[28px] border border-violet-400/20 bg-gradient-to-br from-[#21133c] via-[#130f23] to-[#0b0a12] p-7 shadow-[0_25px_100px_rgba(76,29,149,.14)] md:p-11">
          <div className="pointer-events-none absolute right-[-50px] top-[-100px] h-[330px] w-[330px] rounded-full border border-violet-300/10" />

          <div className="pointer-events-none absolute right-[-5px] top-[-55px] h-[240px] w-[240px] rounded-full border border-violet-300/10" />

          <div className="dash-float pointer-events-none absolute right-12 top-12 hidden text-violet-300/20 md:block">
            <Icon name="sparkles" />
          </div>

          <div className="relative max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[0.08] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.2em] text-violet-200">
              <Icon name="sparkles" />
              Central de controle
            </div>

            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
              Seu próximo nível
              <br />
              começa <span className="text-forge">aqui.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-white/55 md:text-base">
              Olá, {primeiroNome}. Gerencie suas páginas, acompanhe sua
              estrutura e transforme suas ideias em experiências digitais.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard/criar"
                className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_35px_rgba(139,92,246,.3)] transition hover:-translate-y-1 hover:shadow-[0_12px_45px_rgba(139,92,246,.45)]"
              >
                <Icon name="plus" />
                Criar nova página
                <span className="transition-transform group-hover:translate-x-1">
                  <Icon name="arrow" />
                </span>
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-white/70 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
              >
                Conhecer a plataforma
              </Link>

              <Link
                href="/dashboard/financeiro"
                className="inline-flex items-center gap-2 rounded-xl border border-violet-400/20 bg-violet-400/[0.06] px-5 py-3.5 text-sm font-medium text-violet-200 transition hover:border-violet-400/40 hover:bg-violet-400/[0.12] hover:text-white"
              >
                Financeiro
              </Link>

              {isAdmin === true && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-400/10 px-5 py-3.5 text-sm font-medium text-purple-200 transition hover:bg-purple-400/20"
                >
                  Painel administrativo
                </Link>
              )}
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="dash-card dash-enter dash-delay-1 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-xl border border-violet-400/20 bg-violet-400/10 p-3 text-violet-300">
                <Icon name="layers" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-white/30">
                Geral
              </span>
            </div>

            <p className="mt-6 text-sm text-white/50">
              Total de páginas
            </p>

            <div className="mt-1 flex items-end justify-between">
              <span className="text-4xl font-semibold tracking-tight text-white">
                {total}
              </span>
              <span className="text-xs text-violet-300/70">
                Na sua conta
              </span>
            </div>

            <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 opacity-70" />
            </div>
          </div>

          <div className="dash-card dash-enter dash-delay-2 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-emerald-300">
                <Icon name="check" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-white/30">
                Ativas
              </span>
            </div>

            <p className="mt-6 text-sm text-white/50">
              Páginas publicadas
            </p>

            <div className="mt-1 flex items-end justify-between">
              <span className="text-4xl font-semibold tracking-tight text-white">
                {publicadas}
              </span>
              <span className="text-xs text-emerald-300/70">
                Disponíveis online
              </span>
            </div>

            <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all"
                style={{
                  width: `${total ? (publicadas / total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="dash-card dash-enter dash-delay-3 rounded-2xl p-6 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-amber-300">
                <Icon name="file" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-white/30">
                Em andamento
              </span>
            </div>

            <p className="mt-6 text-sm text-white/50">
              Rascunhos
            </p>

            <div className="mt-1 flex items-end justify-between">
              <span className="text-4xl font-semibold tracking-tight text-white">
                {rascunhos}
              </span>
              <span className="text-xs text-amber-300/70">
                Não publicados
              </span>
            </div>

            <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
                style={{
                  width: `${total ? (rascunhos / total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </section>

        <Analytics pages={lista} views={views} />

        {/* CENTRAL DE ATIVIDADES */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.25em] text-violet-300/70">
                <Icon name="clock" />
                Registro da conta
              </div>

              <h2 className="font-display text-2xl font-semibold text-white md:text-3xl">
                Central de <span className="text-forge">atividades</span>
              </h2>

              <p className="mt-2 text-sm text-white/45">
                Acompanhe tudo o que acontece com suas páginas.
              </p>
            </div>

            <div className="rounded-full border border-violet-400/15 bg-violet-400/[0.05] px-4 py-2 text-xs text-violet-200/70">
              Últimas {activities.length} atividades
            </div>
          </div>

          <div className="dash-card overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-5">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Histórico recente
                </h3>
                <p className="mt-1 text-xs text-white/35">
                  Eventos registrados na sua conta
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] font-medium text-emerald-300/80">
                  Histórico ativo
                </span>
              </div>
            </div>

            {activities.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-400/[0.06] text-violet-300">
                  <Icon name="clock" />
                </div>
                <p className="mt-4 text-sm font-medium text-white/75">
                  Nenhuma atividade registrada ainda.
                </p>
                <p className="mt-2 text-xs text-white/35">
                  Suas próximas ações aparecerão aqui automaticamente.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {activities.map((activity) => {
                  const info = activityInfo(activity.action);

                  return (
                    <div
                      key={activity.id}
                      className="flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.025] sm:px-6"
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${info.color}`}
                      >
                        <Icon name={info.icon} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="text-sm font-semibold text-white/90">
                            {info.title}
                          </p>
                          <span className="text-[10px] text-white/25">
                            {new Date(activity.created_at).toLocaleString(
                              "pt-BR",
                              {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs text-white/45">
                          {activity.page_title}
                        </p>
                      </div>

                      <span className="hidden text-[10px] text-white/25 sm:block">
                        {info.description}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[.25em] text-violet-300/70">
                Workspace
              </div>

              <h2 className="font-display text-2xl font-semibold text-white md:text-3xl">
                Minhas <span className="text-forge">páginas</span>
              </h2>

              <p className="mt-2 text-sm text-white/45">
                Todas as suas criações em um só lugar.
              </p>
            </div>

            <div className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-white/50">
              {total} {total === 1 ? "página cadastrada" : "páginas cadastradas"}
            </div>
          </div>

          {!lista.length ? (
            <div className="dash-card relative overflow-hidden rounded-3xl px-6 py-16 text-center md:py-20">
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/10 blur-[80px]" />

              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-300">
                <Icon name="layers" />
              </div>

              <h3 className="relative mt-6 text-xl font-semibold text-white">
                Seu espaço está pronto.
              </h3>

              <p className="relative mx-auto mt-3 max-w-md text-sm leading-6 text-white/45">
                Sua primeira página está a poucos cliques de distância.
                Comece a construir sua presença digital agora.
              </p>

              <Link
                href="/dashboard/criar"
                className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:-translate-y-1"
              >
                <Icon name="plus" />
                Criar minha primeira página
              </Link>
            </div>
          ) : (
            <ListaPaginas pages={lista} />
          )}
        </section>

        <footer className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-white/30">
            LINKFORGE © 2026 — Sua estrutura digital.
          </p>

          <p className="flex items-center gap-2 text-xs text-white/35">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,.8)]" />
            Feito para criar possibilidades.
          </p>
        </footer>
      </main>
    </div>
  );
}
