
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
    link: "Informe um link vÃ¡lido comeÃ§ando com https:// ou http://.",
    preco: "Para produtos com pagamento Pix, informe um preÃ§o entre R$ 5,00 e R$ 10.000,00.",
    salvar: "NÃ£o foi possÃ­vel salvar a pÃ¡gina.",
    limite:
      "VocÃª atingiu o limite de pÃ¡ginas do seu plano. Exclua uma pÃ¡gina no painel ou faÃ§a upgrade para o Pro.",
    assinatura: "NÃ£o foi possÃ­vel verificar a sua assinatura.",
    plano: "NÃ£o foi possÃ­vel carregar os dados do seu plano.",
    contagem: "NÃ£o foi possÃ­vel contar as suas pÃ¡ginas.",
    template: "Esse modelo Ã© exclusivo do plano Pro.",
  };

  return (
    <main className="min-h-screen px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard" className="text-sm text-white/60">
          â Voltar ao painel
        </Link>

        <h1 className="mt-8 font-display text-3xl font-semibold">
          Criar <span className="text-forge">pÃ¡gina</span>
        </h1>

        <p className="mt-3 text-white/60">
          Escolha um modelo e personalize sua pÃ¡gina.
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
