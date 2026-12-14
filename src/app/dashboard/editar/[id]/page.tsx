
import Link from "next/link";
import ImageUpload from "./image-upload";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { criarPagina } from "../actions";

const modelos = [
  {
    id: "product",
    nome: "Loja / Produto",
    descricao: "Ideal para vender produtos e divulgar ofertas.",
    icone: "🛍️",
  },
  {
    id: "services",
    nome: "Serviços",
    descricao: "Para profissionais, empresas e prestadores de serviços.",
    icone: "💼",
  },
  {
    id: "portfolio",
    nome: "Portfólio",
    descricao: "Mostre seus trabalhos, projetos e experiências.",
    icone: "🎨",
  },
  {
    id: "links",
    nome: "Página de links",
    descricao: "Reúna suas redes sociais e contatos em um só lugar.",
    icone: "🔗",
  },
];

export default async function NovaPagina({
  searchParams,
}: {
  searchParams: Promise<{
    erro?: string;
    detalhe?: string;
  }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { erro, detalhe } = await searchParams;

  const mensagens: Record<string, string> = {
    campos: "Preencha o nome e o link de compra.",
    link: "Informe um link válido começando com https:// ou http://.",
    preco: "Informe um preço válido.",
    salvar: "Não foi possível salvar a página.",
  };

  return (
    <main className="min-h-screen px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard" className="text-sm text-white/60">
          ← Voltar ao painel
        </Link>

        <h1 className="mt-8 font-display text-3xl font-semibold">
          Criar <span className="text-forge">página</span>
        </h1>

        <p className="mt-3 text-white/60">
          Escolha um modelo e adicione as informações da sua página.
        </p>

        {erro && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <p className="text-sm text-red-300">
              {mensagens[erro] || "Ocorreu um erro."}
            </p>

            {detalhe && (
              <p className="mt-3 break-all text-sm text-red-200">
                Erro do Supabase: {detalhe}
              </p>
            )}
          </div>
        )}

        <form action={criarPagina} className="card mt-8 space-y-5 p-6">
          <div>
            <p className="mb-3 text-sm font-semibold">
              Escolha o modelo
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {modelos.map((modelo, index) => (
                <label
                  key={modelo.id}
                  className="cursor-pointer"
                >
                  <input
                    type="radio"
                    name="template"
                    value={modelo.id}
                    defaultChecked={index === 0}
                    className="peer sr-only"
                  />

                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/30 peer-checked:border-purple-500 peer-checked:bg-purple-500/10">
                    <div className="text-3xl">{modelo.icone}</div>

                    <h3 className="mt-3 font-semibold">
                      {modelo.nome}
                    </h3>

                    <p className="mt-1 text-sm text-white/50">
                      {modelo.descricao}
                    </p>

                    <p className="mt-3 text-xs font-semibold text-purple-300 opacity-0 peer-checked:opacity-100">
                      Modelo selecionado
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <label className="block text-sm">
            Nome da página
            <input
              name="title"
              required
              maxLength={100}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <label className="block text-sm">
            Preço (R$)
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <label className="block text-sm">
            Descrição
            <textarea
              name="description"
              rows={4}
              maxLength={2000}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <ImageUpload />

          <label className="block text-sm">
            Link do WhatsApp ou checkout
            <input
              name="button_url"
              type="url"
              required
              placeholder="https://..."
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <button type="submit" className="btn btn-primary w-full">
            Criar página
          </button>
        </form>
      </div>
    </main>
  );
}
