
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { formatBRL, reaisToCents } from "@/lib/money";
import { Logo } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { sair } from "./actions";
import ListaPaginas from "./lista-paginas";
import Analytics from "./analytics";
import PlanoBadge from "./plano-badge";
import AtivarAvisos from "./ativar-avisos";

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
    | "trash"
    | "wallet"
    | "orders"
    | "home"
    | "shield";
}) {
  const paths = {
    layers: <>
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />
      <path d="M3 12l9 5 9-5M3 17l9 5 9-5" />
    </>,
    check: <path d="m5 12 4 4L19 6" />,
    file: <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M8 13h8M8 17h8" />
    </>,
    plus: <path d="M12 5v14m-7-7h14" />,
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    sparkles: <>
      <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" />
      <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
    </>,
    clock: <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>,
    edit: <>
      <path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
    </>,
    globe: <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
    </>,
    trash: <>
      <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
      <path d="M10 11v5m4-5v5" />
    </>,
    wallet: <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 9h18M16 15h2" />
    </>,
    orders: <>
      <path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" />
    </>,
    home: <>
      <path d="m3 10 9-7 9 7v10H3z" />
      <path d="M9 20v-6h6v6" />
    </>,
    shield: <>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </>,
  };

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function activityInfo(action: string) {
  const info: Record<string, {
    title: string;
    description: string;
    color: string;
    icon: "plus" | "edit" | "globe" | "trash";
  }> = {
    created: {
      title: "Página criada",
      description: "Um novo modelo foi adicionado.",
      color: "text-violet-300 bg-violet-400/10 border-violet-400/20",
      icon: "plus",
    },
    edited: {
      title: "Página editada",
      description: "As informações foram atualizadas.",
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
      description: "A página deixou de ficar pública.",
      color: "text-amber-300 bg-amber-400/10 border-amber-400/20",
      icon: "globe",
    },
    deleted: {
      title: "Página excluída",
      description: "Uma página foi removida.",
      color: "text-rose-300 bg-rose-400/10 border-rose-400/20",
      icon: "trash",
    },
  };

  return info[action] ?? {
    title: "Atividade registrada",
    description: "Uma ação foi realizada na sua conta.",
    color: "text-white/60 bg-white/5 border-white/10",
    icon: "trash" as const,
  };
}

function QuickLink({
  href,
  title,
  description,
  color,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  color: string;
  icon: "plus" | "wallet" | "orders" | "home" | "shield";
}) {
  return (
    <Link
      href={href}
      className={`group flex min-h-[92px] items-center gap-3 rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:brightness-125 ${color}`}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/20">
        <Icon name={icon} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="mt-1 text-xs leading-4 text-white/65">{description}</p>
      </div>
      <span className="text-white/50 transition group-hover:translate-x-1">
        <Icon name="arrow" />
      </span>
    </Link>
  );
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

  // Vendas pagas depois da última vez que o vendedor abriu "Meus pedidos".
  // Sem registro (primeiro acesso neste navegador), olha os últimos 7 dias.
  const cookieVistos = Number(
    (await cookies()).get("lf_pedidos_vistos")?.value
  );
  const vistoEm =
    Number.isFinite(cookieVistos) && cookieVistos > 0
      ? cookieVistos
      : Date.now() - 7 * 24 * 60 * 60 * 1000;

  const { data: vendasNovasData, count: vendasNovasTotal, error: vendasNovasError } =
    await supabase
      .from("orders")
      .select("id, product_title, amount, paid_at", { count: "exact" })
      .eq("seller_id", user.id)
      .eq("status", "paid")
      .gt("paid_at", new Date(vistoEm).toISOString())
      .order("paid_at", { ascending: false })
      .limit(3);

  if (vendasNovasError) {
    console.error("Erro ao carregar vendas novas:", vendasNovasError.message);
  }

  const vendasNovas = vendasNovasData ?? [];
  const totalVendasNovas = vendasNovasTotal ?? vendasNovas.length;

  return (
    <div className="dashboard-shell relative min-h-screen overflow-hidden">
      <style>{`
        @keyframes dash-enter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .dash-enter {
          animation: dash-enter .45s ease both;
        }

        .dash-card {
          background: linear-gradient(145deg, rgba(25,18,43,.82), rgba(10,9,19,.94));
          border: 1px solid rgba(177,130,255,.14);
          box-shadow: 0 12px 35px rgba(0,0,0,.14);
        }

        .dash-grid {
          background-image:
            linear-gradient(rgba(168,120,255,.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(168,120,255,.035) 1px, transparent 1px);
          background-size: 42px 42px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }

        @media (prefers-reduced-motion: reduce) {
          .dash-enter { animation: none !important; }
        }
      `}</style>

      <div className="dash-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-48 left-1/2 h-[450px] w-[650px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[130px]" />

      <header className="relative z-10 border-b border-white/[0.07] bg-black/40 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 md:px-8">
          <Link href="/" className="transition-opacity hover:opacity-80">
            <Logo />
          </Link>

          <div className="flex items-center gap-3">
            <PlanoBadge userId={user.id} />

            <div className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs text-emerald-200/80">Sistema online</span>
            </div>

            <span className="hidden max-w-[180px] truncate text-xs text-white/40 sm:block">
              {user.email}
            </span>

            <form action={sair}>
              <button
                type="submit"
                className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-400/20"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 md:px-8 md:pt-10">
        {totalVendasNovas > 0 && (
          <Link
            href="/dashboard/pedidos"
            className="dash-enter mb-5 block rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-500/15 to-emerald-500/[0.04] p-4 transition hover:border-emerald-300/50 sm:p-5"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-emerald-100">
                  {totalVendasNovas === 1
                    ? "Você tem 1 venda nova!"
                    : `Você tem ${totalVendasNovas} vendas novas!`}
                </p>
                <ul className="mt-1.5 space-y-0.5 text-xs text-emerald-100/70">
                  {vendasNovas.map((venda) => (
                    <li key={venda.id} className="truncate">
                      {venda.product_title} ·{" "}
                      {formatBRL(reaisToCents(venda.amount) ?? 0)}
                    </li>
                  ))}
                  {totalVendasNovas > vendasNovas.length && (
                    <li>e mais {totalVendasNovas - vendasNovas.length}...</li>
                  )}
                </ul>
              </div>
              <span className="shrink-0 rounded-xl bg-emerald-400/20 px-4 py-2 text-xs font-semibold text-emerald-100">
                Ver pedidos
              </span>
            </div>
          </Link>
        )}

        <section className="dash-enter relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#21133c] via-[#130f23] to-[#0b0a12] p-5 shadow-[0_20px_70px_rgba(76,29,149,.13)] sm:p-8 md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-violet-300/10" />
          <div className="pointer-events-none absolute -right-5 -top-12 h-44 w-44 rounded-full border border-violet-300/10" />

          <div className="relative">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[0.08] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.18em] text-violet-200">
              <Icon name="sparkles" />
              Central de controle
            </div>

            <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl md:text-5xl">
              Olá, {primeiroNome}.
              <br />
              <span className="text-forge">Vamos criar?</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/55">
              Gerencie suas páginas, acompanhe seus resultados e cuide das suas vendas em um só lugar.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <QuickLink
                href="/dashboard/criar"
                title="Criar minha página"
                description="Comece uma nova página"
                color="border-violet-400/30 bg-violet-500/20 hover:bg-violet-500/30"
                icon="plus"
              />

              <QuickLink
                href="/dashboard/financeiro"
                title="Financeiro"
                description="Consulte seus valores"
                color="border-emerald-400/30 bg-emerald-500/15 hover:bg-emerald-500/25"
                icon="wallet"
              />

              <QuickLink
                href="/dashboard/pedidos"
                title="Meus pedidos"
                description="Veja suas vendas e compradores"
                color="border-sky-400/30 bg-sky-500/15 hover:bg-sky-500/25"
                icon="orders"
              />

              <QuickLink
                href="/"
                title="Conhecer a plataforma"
                description="Voltar para a página inicial"
                color="border-amber-400/30 bg-amber-500/15 hover:bg-amber-500/25"
                icon="home"
              />

              {isAdmin === true && (
                <QuickLink
                  href="/admin"
                  title="Painel administrativo"
                  description="Gerenciar a plataforma"
                  color="border-fuchsia-400/30 bg-fuchsia-500/15 hover:bg-fuchsia-500/25"
                  icon="shield"
                />
              )}
            </div>
          </div>
        </section>

        <section className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-7 sm:gap-4">
          <div className="dash-card rounded-2xl p-3 sm:p-5">
            <div className="flex items-center gap-2 text-violet-300">
              <Icon name="layers" />
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider sm:inline">Geral</span>
            </div>
            <p className="mt-3 text-[11px] leading-4 text-white/50 sm:text-sm">Total de páginas</p>
            <p className="mt-1 text-2xl font-semibold text-white sm:text-4xl">{total}</p>
          </div>

          <div className="dash-card rounded-2xl p-3 sm:p-5">
            <div className="flex items-center gap-2 text-emerald-300">
              <Icon name="check" />
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider sm:inline">Ativas</span>
            </div>
            <p className="mt-3 text-[11px] leading-4 text-white/50 sm:text-sm">Publicadas</p>
            <p className="mt-1 text-2xl font-semibold text-white sm:text-4xl">{publicadas}</p>
          </div>

          <div className="dash-card rounded-2xl p-3 sm:p-5">
            <div className="flex items-center gap-2 text-amber-300">
              <Icon name="file" />
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider sm:inline">Rascunhos</span>
            </div>
            <p className="mt-3 text-[11px] leading-4 text-white/50 sm:text-sm">Não publicadas</p>
            <p className="mt-1 text-2xl font-semibold text-white sm:text-4xl">{rascunhos}</p>
          </div>
        </section>

        {process.env.VAPID_PUBLIC_KEY && (
          <section className="mt-5 sm:mt-7">
            <AtivarAvisos vapidPublicKey={process.env.VAPID_PUBLIC_KEY} />
          </section>
        )}

        <section className="mt-8">
          <Analytics pages={lista} views={views} />
        </section>

        <section className="mt-8">
          <details className="dash-card overflow-hidden rounded-2xl" open>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-violet-300/70">
                  <Icon name="clock" />
                  Registro da conta
                </div>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  Central de atividades
                </h2>
                <p className="mt-1 text-xs text-white/40">
                  Últimas {activities.length} atividades
                </p>
              </div>
              <span className="text-sm text-violet-200">Abrir / fechar</span>
            </summary>

            <div className="border-t border-white/[0.06]">
              {activities.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-sm text-white/65">Nenhuma atividade registrada ainda.</p>
                  <p className="mt-1 text-xs text-white/35">
                    Suas próximas ações aparecerão aqui.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.05]">
                  {activities.map((activity) => {
                    const info = activityInfo(activity.action);

                    return (
                      <div
                        key={activity.id}
                        className="flex items-center gap-3 px-4 py-3 sm:px-5"
                      >
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${info.color}`}>
                          <Icon name={info.icon} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white/90">
                            {info.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-white/45">
                            {activity.page_title}
                          </p>
                        </div>

                        <span className="shrink-0 text-[10px] text-white/35">
                          {new Date(activity.created_at).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </details>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300/70">
                Workspace
              </div>
              <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                Minhas páginas
              </h2>
              <p className="mt-1 text-xs text-white/45 sm:text-sm">
                Todas as suas criações em um só lugar.
              </p>
            </div>

            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] text-white/50 sm:text-xs">
              {total} {total === 1 ? "página" : "páginas"}
            </span>
          </div>

          {!lista.length ? (
            <div className="dash-card rounded-3xl px-5 py-12 text-center sm:py-16">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-300">
                <Icon name="layers" />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-white">
                Seu espaço está pronto.
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/45">
                Sua primeira página está a poucos cliques de distância.
              </p>

              <Link
                href="/dashboard/criar"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                <Icon name="plus" />
                Criar minha primeira página
              </Link>
            </div>
          ) : (
            <ListaPaginas pages={lista} />
          )}
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/[0.07] pt-5 text-center sm:flex-row sm:text-left">
          <p className="text-[11px] text-white/30">
            LINKFORGE © 2026 — Sua estrutura digital.
          </p>
          <p className="text-[11px] text-white/35">
            Feito para criar possibilidades.
          </p>
        </footer>
      </main>
    </div>
  );
}
