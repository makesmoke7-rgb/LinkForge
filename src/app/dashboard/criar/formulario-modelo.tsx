
"use client";

import { useState } from "react";
import Link from "next/link";
import ImageUpload from "./image-upload";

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

  const campo =
    "mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white";

  const modelosDisponiveis = modelos.filter(
    (modelo) => planoPro || !modelo.pro
  );

  return (
    <form action={action} className="card mt-8 space-y-5 p-6">
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Escolha o modelo</p>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
            Plano {planoPro ? "Pro" : "Free"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {modelosDisponiveis.map((modelo) => (
            <button
              key={modelo.id}
              type="button"
              onClick={() => setTemplate(modelo.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                template === modelo.id
                  ? "border-purple-500 bg-purple-500/10"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20"
              }`}
            >
              <div className="text-3xl">{modelo.icone}</div>
              <h3 className="mt-3 font-semibold">{modelo.nome}</h3>
              <p className="mt-1 text-sm text-white/50">
                {modelo.descricao}
              </p>

              {template === modelo.id && (
                <p className="mt-3 text-xs font-semibold text-purple-300">
                  Modelo selecionado
                </p>
              )}
            </button>
          ))}
        </div>

        {!planoPro && (
          <div className="mt-4 rounded-xl border border-violet-400/20 bg-violet-500/[0.08] p-4">
            <p className="text-sm font-semibold text-violet-200">
              Desbloqueie todos os modelos com o Pro
            </p>
            <p className="mt-1 text-xs text-white/50">
              Tenha acesso aos modelos Serviços e Página de links.
            </p>
            <Link
              href="/dashboard/assinatura"
              className="mt-3 inline-flex rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              Conhecer o Pro
            </Link>
          </div>
        )}
      </div>

      {template === "product" && (
        <>
          <h2 className="text-lg font-semibold">Informações do produto</h2>

          <label className="block text-sm">
            Nome do produto
            <input name="title" required maxLength={100} className={campo} />
          </label>

          <label className="block text-sm">
            Preço (R$)
            <input name="price" type="number" min="0" step="0.01" className={campo} />
          </label>

          <label className="block text-sm">
            Descrição do produto
            <textarea name="description" rows={4} maxLength={2000} className={campo} />
          </label>

          <ImageUpload />

          <label className="block text-sm">
            Link de compra (opcional)
            <input name="button_url" type="url" placeholder="https://..." className={campo} />
            <span className="mt-1 block text-xs text-white/50">
              Deixe em branco para vender pelo checkout Pix do LinkForge (precisa ter preço).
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
            <input name="price" type="number" min="0" step="0.01" className={campo} />
          </label>

          <label className="block text-sm">
            Quais serviços você oferece?
            <textarea name="description" rows={5} maxLength={2000} className={campo} />
          </label>

          <ImageUpload />

          <label className="block text-sm">
            Link para contato ou WhatsApp
            <input name="button_url" type="url" required placeholder="https://..." className={campo} />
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
            <textarea name="description" rows={6} maxLength={2000} className={campo} />
          </label>

          <ImageUpload />

          <label className="block text-sm">
            Link para contato
            <input name="button_url" type="url" required placeholder="https://..." className={campo} />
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
            <textarea name="description" rows={3} maxLength={2000} className={campo} />
          </label>

          <ImageUpload />

          <label className="block text-sm">
            Link principal
            <input name="button_url" type="url" required placeholder="https://..." className={campo} />
          </label>
        </>
      )}

      <button type="submit" className="btn btn-primary w-full">
        Criar página
      </button>
    </form>
  );
}
