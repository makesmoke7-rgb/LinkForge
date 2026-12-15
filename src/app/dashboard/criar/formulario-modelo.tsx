"use client";

import { useState } from "react";
import Link from "next/link";
import ImageUpload from "./image-upload";

type LinkItem = {
  id: string;
  title: string;
  url: string;
};

const modelos = [
  {
    id: "product",
    nome: "Loja / Produto",
    descricao: "Venda produtos e divulgue ofertas.",
    icone: "🛍️",
    pro: false,
  },
  {
    id: "services",
    nome: "Serviços",
    descricao: "Divulgue seus serviços e receba contatos.",
    icone: "💼",
    pro: true,
  },
  {
    id: "portfolio",
    nome: "Portfólio",
    descricao: "Mostre seus trabalhos e projetos.",
    icone: "🎨",
    pro: false,
  },
  {
    id: "links",
    nome: "Página de links",
    descricao: "Reúna suas redes e contatos.",
    icone: "🔗",
    pro: true,
  },
];

export default function FormularioModelo({
  action,
  planoPro,
}: {
  action: (formData: FormData) => void | Promise<void>;
  planoPro: boolean;
}) {
  const [template, setTemplate] = useState("product");
  const [modeloBloqueado, setModeloBloqueado] = useState<string | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([
    { id: "link-1", title: "", url: "" },
  ]);

  const campo =
    "mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white";

  const modeloSelecionado = modelos.find(
    (modelo) => modelo.id === modeloBloqueado
  );

  function atualizarLink(
    id: string,
    campo: "title" | "url",
    valor: string
  ) {
    setLinks((atuais) =>
      atuais.map((link) =>
        link.id === id ? { ...link, [campo]: valor } : link
      )
    );
  }

  function adicionarLink() {
    if (links.length >= 30) return;

    setLinks((atuais) => [
      ...atuais,
      {
        id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: "",
        url: "",
      },
    ]);
  }

  function removerLink(id: string) {
    setLinks((atuais) => atuais.filter((link) => link.id !== id));
  }

  return (
    <>
      <form action={action} className="card mt-8 space-y-5 p-6">
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Escolha o modelo</p>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
              Plano {planoPro ? "Pro" : "Free"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {modelos.map((modelo) => {
              const bloqueado = modelo.pro && !planoPro;

              return (
                <button
                  key={modelo.id}
                  type="button"
                  onClick={() => {
                    if (bloqueado) {
                      setModeloBloqueado(modelo.id);
                      return;
                    }

                    setTemplate(modelo.id);
                  }}
                  className={`relative rounded-2xl border p-4 text-left transition ${
                    template === modelo.id && !bloqueado
                      ? "border-purple-500 bg-purple-500/10"
                      : bloqueado
                        ? "border-violet-400/20 bg-violet-500/[0.05] hover:border-violet-400/50"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="text-3xl">{modelo.icone}</div>

                    {bloqueado ? (
                      <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-[10px] font-bold text-violet-200">
                        PRO 🔒
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                        Disponível
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-semibold">{modelo.nome}</h3>

                  <p className="mt-1 text-sm text-white/50">
                    {modelo.descricao}
                  </p>

                  {bloqueado && (
                    <p className="mt-3 text-xs font-semibold text-violet-300">
                      Clique para desbloquear →
                    </p>
                  )}

                  {template === modelo.id && !bloqueado && (
                    <p className="mt-3 text-xs font-semibold text-purple-300">
                      Modelo selecionado
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <input type="hidden" name="template" value={template} />

        {template === "product" && (
          <>
            <h2 className="text-lg font-semibold">Informações do produto</h2>

            <label className="block text-sm">
              Nome do produto
              <input name="title" required maxLength={100} className={campo} />
            </label>

            <label className="block text-sm">
              Preço (R$)
              <input
                name="price"
                type="number"
                min="5"
                max="10000"
                step="0.01"
                placeholder="A partir de 5,00"
                className={campo}
              />
            </label>

            <label className="block text-sm">
              Descrição do produto
              <textarea
                name="description"
                rows={4}
                maxLength={2000}
                className={campo}
              />
            </label>

            <ImageUpload />

            <label className="block text-sm">
              Link de compra (opcional)
              <input
                name="button_url"
                type="url"
                placeholder="https://..."
                className={campo}
              />
              <span className="mt-1 block text-xs text-white/50">
                Deixe em branco para vender pelo checkout Pix do LINKFORGE
                (precisa ter preço).
              </span>
            </label>

            <label className="block text-sm">
              WhatsApp do vendedor
              <input
                name="seller_whatsapp"
                type="tel"
                required
                inputMode="numeric"
                placeholder="Ex.: (62) 99999-9999"
                className={campo}
              />
              <span className="mt-1 block text-xs text-white/50">
                Obrigatório. O comprador poderá falar com você depois da
                confirmação do pagamento.
              </span>
            </label>
          </>
        )}

        {template === "services" && (
          <>
            <h2 className="text-lg font-semibold">Informações do serviço</h2>

            <label className="block text-sm">
              Nome do profissional ou empresa
              <input name="title" required maxLength={100} className={campo} />
            </label>

            <label className="block text-sm">
              Valor ou orçamento (R$)
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                className={campo}
              />
            </label>

            <label className="block text-sm">
              Quais serviços você oferece?
              <textarea
                name="description"
                rows={5}
                maxLength={2000}
                className={campo}
              />
            </label>

            <ImageUpload />

            <label className="block text-sm">
              Link para contato ou WhatsApp
              <input
                name="button_url"
                type="url"
                required
                placeholder="https://..."
                className={campo}
              />
            </label>
          </>
        )}

        {template === "portfolio" && (
          <>
            <h2 className="text-lg font-semibold">Seu portfólio</h2>

            <label className="block text-sm">
              Seu nome ou nome profissional
              <input name="title" required maxLength={100} className={campo} />
            </label>

            <label className="block text-sm">
              Apresentação e experiências
              <textarea
                name="description"
                rows={6}
                maxLength={2000}
                className={campo}
              />
            </label>

            <ImageUpload />

            <label className="block text-sm">
              Link para contato
              <input
                name="button_url"
                type="url"
                required
                placeholder="https://..."
                className={campo}
              />
            </label>
          </>
        )}

        {template === "links" && (
          <>
            <h2 className="text-lg font-semibold">Sua página de links</h2>

            <label className="block text-sm">
              Seu nome ou nome da página
              <input name="title" required maxLength={100} className={campo} />
            </label>

            <label className="block text-sm">
              Pequena apresentação
              <textarea
                name="description"
                rows={3}
                maxLength={2000}
                className={campo}
              />
            </label>

            <ImageUpload />

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">Seus links</h3>
                <p className="mt-1 text-xs text-white/50">
                  Adicione suas redes sociais, lojas, contatos e outros
                  endereços.
                </p>
              </div>

              <input
                type="hidden"
                name="links"
                value={JSON.stringify(links)}
              />

              {links.map((link, index) => (
                <div
                  key={link.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      Link {index + 1}
                    </span>

                    {links.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removerLink(link.id)}
                        className="text-xs font-semibold text-red-300 transition hover:text-red-200"
                      >
                        Remover
                      </button>
                    )}
                  </div>

                  <label className="block text-sm">
                    Nome do botão
                    <input
                      value={link.title}
                      onChange={(event) =>
                        atualizarLink(link.id, "title", event.target.value)
                      }
                      required
                      maxLength={80}
                      placeholder="Ex.: Meu Instagram"
                      className={campo}
                    />
                  </label>

                  <label className="mt-3 block text-sm">
                    Endereço do link
                    <input
                      value={link.url}
                      onChange={(event) =>
                        atualizarLink(link.id, "url", event.target.value)
                      }
                      required
                      type="url"
                      placeholder="https://..."
                      className={campo}
                    />
                  </label>
                </div>
              ))}

              <button
                type="button"
                onClick={adicionarLink}
                disabled={links.length >= 30}
                className="w-full rounded-xl border border-dashed border-purple-400/40 px-4 py-3 text-sm font-semibold text-purple-200 transition hover:bg-purple-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                + Adicionar outro link ({links.length}/30)
              </button>
            </div>
          </>
        )}

        <button type="submit" className="btn btn-primary w-full">
          Criar página
        </button>
      </form>

      {modeloBloqueado && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModeloBloqueado(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upgrade-title"
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-violet-400/25 bg-[#110d1c] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModeloBloqueado(null)}
              aria-label="Fechar"
              className="absolute right-4 top-4 rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/15 text-3xl">
              ✨
            </div>

            <span className="text-xs font-bold uppercase tracking-[.2em] text-violet-300">
              Exclusivo Pro
            </span>

            <h2
              id="upgrade-title"
              className="mt-2 text-2xl font-bold text-white"
            >
              Desbloqueie {modeloSelecionado?.nome}!
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/60">
              Esse modelo é exclusivo do LINKFORGE Pro. Atualize seu plano
              para liberar esse e todos os outros modelos da plataforma.
            </p>

            <div className="mt-6 rounded-2xl border border-violet-400/20 bg-violet-500/[0.08] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">
                LINKFORGE Pro
              </p>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">
                  R$ 29,99
                </span>
                <span className="text-sm text-white/45">/ 30 dias</span>
              </div>

              <ul className="mt-4 space-y-2 text-sm text-white/70">
                <li>✓ Todos os 4 modelos liberados</li>
                <li>✓ Até 20 páginas</li>
                <li>✓ Comissão reduzida para 5%</li>
                <li>✓ Remoção da marca LINKFORGE</li>
              </ul>
            </div>

            <Link
              href="/dashboard/assinatura"
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-violet-500"
            >
              Atualizar para o plano Pro
            </Link>

            <button
              type="button"
              onClick={() => setModeloBloqueado(null)}
              className="mt-3 w-full rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              Continuar no plano Free
            </button>
          </div>
        </div>
      )}
    </>
  );
}
