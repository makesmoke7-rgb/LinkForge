import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { criarPagina } from "../actions";
import FormularioModelo from "./formulario-modelo";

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

  const { data: assinatura } = await supabase
    .from("user_subscriptions")
    .select("plan_id, status, expires_at")
    .eq("user_id", user.id)
    .maybeSingle();

  const pro =
    assinatura?.plan_id === "pro" &&
    assinatura.status === "active" &&
    (!assinatura.expires_at ||
      new Date(assinatura.expires_at).getTime() > Date.now());

  const { erro, detalhe } = await searchParams;

  const mensagens: Record<string, string> = {
    campos: "Preencha o nome e o link de contato ou compra.",
    link: "Informe um link válido começando com https:// ou http://.",
    preco:
      "Para produtos com pagamento Pix, informe um preço entre R$ 5,00 e R$ 10.000,00.",
    whatsapp:
      "Informe um WhatsApp válido com DDD para que seus compradores possam falar com você após a confirmação do pagamento.",
    links: "Adicione pelo menos um link com título e endereço válidos.",
    salvar: "Não foi possível salvar a página.",
    limite:
      "Você atingiu o limite de páginas do seu plano. Exclua uma página no painel ou faça upgrade para o Pro.",
    assinatura: "Não foi possível verificar a sua assinatura.",
    plano: "Não foi possível carregar os dados do seu plano.",
    contagem: "Não foi possível contar as suas páginas.",
    template: "Esse modelo é exclusivo do plano Pro.",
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
          Escolha um modelo e personalize sua página.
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

        <FormularioModelo action={criarPagina} planoPro={pro} />
      </div>
    </main>
  );
}
