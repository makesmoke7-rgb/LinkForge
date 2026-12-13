
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { sair } from "./actions";
import CopiarLink from "./copiar-link";
import GerenciarPagina from "./gerenciar-pagina";

export const metadata: Metadata = {
  title: "Painel — LINKFORGE",
  robots: { index: false },
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: pages } = await supabase
    .from("pages")
    .select("id, title, slug, price, published")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-ink/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/"><Logo /></Link>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[220px] truncate text-sm text-white/55 sm:block">
              {user.email}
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold md:text-4xl">
              Seu <span className="text-forge">painel</span>
            </h1>
            <p className="mt-3 text-white/60">
              Gerencie suas páginas de venda.
            </p>
          </div>

          <Link href="/dashboard/criar" className="btn btn-primary">
            + Criar página
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <h2 className="font-display text-lg font-semibold">
              Plano atual
            </h2>
            <span className="mt-5 inline-block rounded-full border border-white/10 px-3 py-1 text-xs text-white/60">
              FREE
            </span>
            <p className="mt-5 text-sm text-white/60">
              Você está no plano FREE.
            </p>
          </div>

          <div className="card p-8">
            <h2 className="font-display text-lg font-semibold">
              Suas páginas
            </h2>
            <p className="mt-3 text-3xl font-semibold text-forge">
              {pages?.length ?? 0}
            </p>
            <p className="mt-2 text-sm text-white/60">
              Páginas cadastradas na sua conta.
            </p>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="font-display text-xl font-semibold">
            Minhas páginas
          </h2>

          {!pages?.length ? (
            <div className="card mt-5 p-8 text-center">
              <p className="text-white/60">
                Você ainda não criou nenhuma página.
              </p>
              <Link href="/dashboard/criar" className="btn btn-primary mt-6 inline-flex">
                Criar minha primeira página
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {pages.map((page) => (
                <div key={page.id} className="card flex flex-wrap items-center justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <h3 className="font-semibold">{page.title}</h3>
                    <p className="mt-1 break-all text-sm text-white/50">
                      /p/{page.slug}
                    </p>

                    <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs ${
                      page.published
                        ? "bg-green-500/10 text-green-400"
                        : "bg-yellow-500/10 text-yellow-400"
                    }`}>
                      {page.published ? "Publicada" : "Rascunho"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-forge">
                      {page.price != null
                        ? `R$ ${Number(page.price).toFixed(2)}`
                        : "Sem preço"}
                    </span>

                    <CopiarLink slug={page.slug} />

                    <Link
                      href={`/dashboard/editar/${page.id}`}
                      className="btn btn-ghost"
                    >
                      Editar
                    </Link>

                    <Link
                      href={`/p/${page.slug}`}
                      target="_blank"
                      className="btn btn-primary"
                    >
                      Visualizar
                    </Link>

                    <GerenciarPagina
                      id={page.id}
                      published={page.published ?? false}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
