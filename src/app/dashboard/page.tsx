
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon, Logo } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { sair } from "./actions";

export const metadata: Metadata = {
  title: "Painel — LINKFORGE",
  robots: { index: false },
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) redirect("/login");

  const email = typeof claims.email === "string" ? claims.email : "";

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-ink/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="LINKFORGE, página inicial">
            <Logo />
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-[220px] truncate text-sm text-white/55 sm:block">
              {email}
            </span>
            <form action={sair}>
              <button type="submit" className="btn btn-ghost h-10 px-5">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 md:py-16">
        <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Seu <span className="text-forge">painel</span>
        </h1>

        <p className="mt-3 max-w-xl text-white/60">
          Sua conta está ativa. A criação de páginas estará disponível em breve.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">
                Plano atual
              </h2>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                FREE
              </span>
            </div>
            <p className="mt-5 text-sm text-white/60">
              Você está no plano FREE. O plano PRO ainda não está disponível.
            </p>
          </div>

          <div className="card p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">
                Suas páginas
              </h2>
              <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold">
                Em breve
              </span>
            </div>
            <p className="mt-5 text-sm text-white/60">
              Você ainda não tem páginas. O editor será liberado nas próximas etapas.
            </p>
            <button
              type="button"
              disabled
              className="btn btn-ghost mt-6 w-full cursor-not-allowed opacity-60"
            >
              <Icon name="layout" className="h-4 w-4" /> Criar página
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
