
import Link from "next/link";
import ImageUpload from "./image-upload";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { criarPagina } from "../actions";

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
          Adicione as informações do seu produto.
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
          <label className="block text-sm">
            Nome do produto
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
            Salvar página
          </button>
        </form>
      </div>
    </main>
  );
}
