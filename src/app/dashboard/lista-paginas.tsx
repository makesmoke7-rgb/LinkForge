
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CopiarLink from "./copiar-link";
import GerenciarPagina from "./gerenciar-pagina";

type Pagina = {
  id: string;
  title: string;
  slug: string;
  price: number | null;
  published: boolean | null;
};

type Filtro = "todas" | "publicadas" | "rascunhos";

export default function ListaPaginas({
  pages,
}: {
  pages: Pagina[];
}) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todas");

  const contagens = {
    todas: pages.length,
    publicadas: pages.filter((p) => p.published).length,
    rascunhos: pages.filter((p) => !p.published).length,
  };

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return pages.filter((page) => {
      const combinaBusca =
        page.title.toLowerCase().includes(termo) ||
        page.slug.toLowerCase().includes(termo);

      const combinaFiltro =
        filtro === "todas" ||
        (filtro === "publicadas" && page.published) ||
        (filtro === "rascunhos" && !page.published);

      return combinaBusca && combinaFiltro;
    });
  }, [pages, busca, filtro]);

  return (
    <div>
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="relative">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-300/50"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou endereço da página..."
            className="h-12 w-full rounded-xl border border-violet-400/15 bg-[#100d1a]/80 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["todas", "Todas"],
              ["publicadas", "Publicadas"],
              ["rascunhos", "Rascunhos"],
            ] as const
          ).map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              onClick={() => setFiltro(valor)}
              className={`rounded-xl border px-4 py-2.5 text-xs font-medium transition duration-200 ${
                filtro === valor
                  ? "border-violet-400/40 bg-violet-500/20 text-violet-200 shadow-[0_0_20px_rgba(139,92,246,.12)]"
                  : "border-white/10 bg-white/[0.03] text-white/50 hover:border-violet-400/25 hover:text-white"
              }`}
            >
              {texto}
              <span className="ml-2 opacity-60">
                {contagens[valor]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {filtradas.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-14 text-center">
          <div className="text-3xl text-violet-300/60">⌕</div>
          <h3 className="mt-3 font-semibold text-white">
            Nenhuma página encontrada
          </h3>
          <p className="mt-2 text-sm text-white/40">
            Tente outro nome ou altere o filtro selecionado.
          </p>
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setFiltro("todas");
            }}
            className="mt-5 text-sm font-medium text-violet-300 transition hover:text-white"
          >
            Limpar busca e filtros
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtradas.map((page, index) => (
            <article
              key={page.id}
              className="dash-card group rounded-2xl p-5 transition duration-300"
              style={{
                animation: "dash-enter .4s ease both",
                animationDelay: `${Math.min(index * 0.05, 0.3)}s`,
              }}
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 text-violet-300 transition group-hover:border-violet-400/40">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 2v6h6M8 13h8M8 17h8" />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold text-white transition group-hover:text-violet-200 md:text-lg">
                      {page.title}
                    </h3>

                    <p className="mt-1 break-all text-xs text-white/35">
                      /p/{page.slug}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium ${
                          page.published
                            ? "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300"
                            : "border-amber-400/20 bg-amber-400/[0.08] text-amber-300"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            page.published
                              ? "bg-emerald-400"
                              : "bg-amber-400"
                          }`}
                        />
                        {page.published ? "Publicada" : "Rascunho"}
                      </span>

                      <span className="text-xs text-white/35">
                        {page.price != null
                          ? `R$ ${Number(page.price).toFixed(2).replace(".", ",")}`
                          : "Sem preço definido"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <CopiarLink slug={page.slug} />

                  <Link
                    href={`/dashboard/editar/${page.id}`}
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white/70 transition hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-white"
                  >
                    Editar
                  </Link>

                  <Link
                    href={`/p/${page.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5"
                  >
                    Visualizar
                  </Link>

                  <GerenciarPagina
                    id={page.id}
                    published={page.published ?? false}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-5 text-xs text-white/30">
        Exibindo {filtradas.length} de {pages.length} páginas.
      </p>
    </div>
  );
}
