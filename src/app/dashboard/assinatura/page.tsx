
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Minha assinatura — LINKFORGE",
  robots: { index: false },
};

function dataBR(valor: string | null) {
  if (!valor) return "—";
  return new Date(valor).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

function dinheiro(valor: number) {
  return (valor / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default async function AssinaturaPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: assinatura }, { data: pagamentos }] = await Promise.all([
    supabase
      .from("user_subscriptions")
      .select("plan_id, status, started_at, expires_at, last_payment_at")
      .eq("user_id", user.id)
      .maybeSingle(),

    supabase
      .from("subscription_payments")
      .select("id, amount_cents, status, created_at, paid_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const planoPro = assinatura?.plan_id === "pro";
  const vencida =
    planoPro &&
    assinatura?.expires_at &&
    new Date(assinatura.expires_at).getTime() <= Date.now();

  const statusTexto = vencida
    ? "Expirada"
    : planoPro
      ? "Ativa"
      : "Plano gratuito";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08080d] px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-full max-w-[800px] -translate-x-1/2 rounded-full bg-violet-700/15 blur-[120px]" />

      <div className="relative mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
        >
          ← Voltar ao painel
        </Link>

        <header className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[.24em] text-violet-300">
            Conta LINKFORGE
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Minha assinatura
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-white/55">
            Acompanhe seu plano, a validade e os pagamentos da sua conta.
          </p>
        </header>

        <section className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          <div className="overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#24143f] via-[#151022] to-[#0d0b14] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs text-white/75">
                Seu plano atual
              </span>

              <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                planoPro && !vencida
                  ? "border border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
                  : "border border-white/10 bg-white/5 text-white/65"
              }`}>
                {statusTexto}
              </span>
            </div>

            <div className="mt-8">
              <h2 className="text-4xl font-bold tracking-tight">
                {planoPro ? "LINKFORGE Pro" : "LINKFORGE Free"}
              </h2>

              <p className="mt-2 text-sm text-white/55">
                {planoPro
                  ? "Mais espaço para crescer e vender."
                  : "O essencial para começar sua presença digital."}
              </p>
            </div>

            <div className="mt-7 flex items-end gap-2">
              <span className="text-4xl font-semibold">
                {planoPro ? "R$ 29,99" : "Grátis"}
              </span>

              {planoPro && (
                <span className="pb-1 text-sm text-white/45">
                  / 30 dias
                </span>
              )}
            </div>

            <div className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
              <div>
                <p className="text-xs text-white/45">Páginas permitidas</p>
                <p className="mt-1 text-lg font-semibold">
                  {planoPro ? "20 páginas" : "3 páginas"}
                </p>
              </div>

              <div>
                <p className="text-xs text-white/45">Taxa por venda</p>
                <p className="mt-1 text-lg font-semibold">
                  {planoPro ? "5%" : "10%"}
                </p>
              </div>

              {planoPro && (
                <div>
                  <p className="text-xs text-white/45">Início do ciclo atual</p>
                  <p className="mt-1 text-sm font-medium">
                    {dataBR(assinatura?.started_at ?? null)}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-white/45">Válido até</p>
                <p className="mt-1 text-sm font-medium">
                  {planoPro
                    ? dataBR(assinatura?.expires_at ?? null)
                    : "Sem vencimento"}
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-violet-300/15 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">
                {planoPro ? "Renovação do Pro" : "Conheça o LINKFORGE Pro"}
              </p>

              <p className="mt-1 text-xs leading-5 text-white/55">
                {planoPro
                  ? "A renovação por Pix ficará disponível nesta área. Você poderá informar seus dados de cobrança a cada renovação."
                  : "O Pro custa R$ 29,99 por ciclo de 30 dias e inclui até 20 páginas, todos os modelos, remoção da marca LINKFORGE e taxa de 5% por venda."}
              </p>

              <button
                type="button"
                disabled
                className="mt-4 w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white/40"
              >
                {planoPro
                  ? "Renovar com Pix — em configuração"
                  : "Assinar Pro — em configuração"}
              </button>

              <p className="mt-2 text-center text-[11px] text-white/35">
                Nenhuma cobrança será feita nesta etapa.
              </p>
            </div>
          </div>

          <aside className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 sm:p-7">
            <h2 className="text-lg font-semibold">Benefícios do Pro</h2>

            <ul className="mt-5 space-y-4 text-sm text-white/70">
              {[
                "Até 20 páginas publicadas ou em edição",
                "Todos os modelos disponíveis",
                "Remoção da marca LINKFORGE",
                "Taxa reduzida de 5% por venda",
                "Estatísticas ampliadas de visitas e cliques",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="text-violet-300">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs leading-5 text-white/45">
                O plano gratuito continua disponível. Você só passa para o Pro quando concluir um pagamento Pix aprovado.
              </p>
            </div>
          </aside>
        </section>

        <section className="mt-8 rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Histórico de pagamentos
              </h2>

              <p className="mt-1 text-xs text-white/45">
                Últimas cobranças da sua assinatura.
              </p>
            </div>

            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/45">
              {pagamentos?.length ?? 0} registros
            </span>
          </div>

          {!pagamentos?.length ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center">
              <p className="text-sm text-white/60">
                Nenhum pagamento de assinatura encontrado.
              </p>

              <p className="mt-1 text-xs text-white/35">
                Quando você fizer uma cobrança, ela aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-white/[0.07]">
              {pagamentos.map((pagamento) => (
                <div
                  key={pagamento.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {dinheiro(pagamento.amount_cents)}
                    </p>

                    <p className="mt-1 text-xs text-white/40">
                      {dataBR(pagamento.created_at)}
                    </p>
                  </div>

                  <span className={`rounded-full px-3 py-1.5 text-xs ${
                    pagamento.status === "paid"
                      ? "bg-emerald-400/10 text-emerald-200"
                      : pagamento.status === "pending"
                        ? "bg-amber-400/10 text-amber-200"
                        : "bg-white/10 text-white/55"
                  }`}>
                    {pagamento.status === "paid"
                      ? "Pago"
                      : pagamento.status === "pending"
                        ? "Pendente"
                        : pagamento.status === "expired"
                          ? "Expirado"
                          : "Cancelado"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-white/30">
          LINKFORGE © 2026 — Sua estrutura digital.
        </p>
      </div>
    </main>
  );
}
