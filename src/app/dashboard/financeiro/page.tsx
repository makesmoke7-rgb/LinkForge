import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatBRL, reaisToCents } from "@/lib/money";
import {
  ORDER_STATUS_LABELS,
  isOrderStatus,
  type OrderStatus,
} from "@/lib/orders/status";
import FormularioSaque from "./formulario-saque";

export const metadata: Metadata = {
  title: "Financeiro",
  robots: { index: false, follow: false },
};

const LIMITE_CONSULTA = 1000;
const LINHAS_HISTORICO = 50;

type SaldoCarteira = {
  total_received: number | string;
  available_balance: number | string;
  reserved_balance: number | string;
  total_withdrawn: number | string;
};

type Movimentacao = {
  id: string;
  type: string;
  amount: number | string;
  description: string | null;
  created_at: string;
};

const TIPO_MOVIMENTACAO: Record<string, string> = {
  sale_credit: "Venda recebida",
  withdrawal_debit: "Saque",
  withdrawal_reversal: "Estorno de saque",
  adjustment: "Ajuste",
};

type Pedido = {
  id: string;
  amount: number | string | null;
  platform_fee: number | string | null;
  provider_fee: number | string | null;
  seller_amount: number | string | null;
  status: string;
  product_title: string | null;
  buyer_name: string | null;
  created_at: string;
  paid_at: string | null;
};

const cents = (valor: number | string | null) =>
  reaisToCents(valor) ?? 0;

const COR_STATUS: Record<OrderStatus, string> = {
  paid: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  pending: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  cancelled: "border-white/15 bg-white/5 text-white/55",
  refunded: "border-rose-400/25 bg-rose-400/10 text-rose-300",
};

function formatarData(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default async function FinanceiroPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [
    { data: saldoData, error: saldoError },
    { data: movimentacoesData, error: movimentacoesError },
  ] = await Promise.all([
    supabase.rpc("get_wallet_balance"),
    supabase
      .from("wallet_transactions")
      .select("id, type, amount, description, created_at")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (saldoError) {
    console.error("Erro ao carregar saldo:", saldoError.message);
  }

  if (movimentacoesError) {
    console.error(
      "Erro ao carregar movimentações:",
      movimentacoesError.message
    );
  }

  const saldo: SaldoCarteira | null = Array.isArray(saldoData)
    ? (saldoData[0] as SaldoCarteira | undefined) ?? null
    : (saldoData as SaldoCarteira | null);

  const movimentacoes: Movimentacao[] =
    movimentacoesData ?? [];

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, amount, platform_fee, provider_fee, seller_amount, status, product_title, buyer_name, created_at, paid_at"
    )
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false })
    .limit(LIMITE_CONSULTA);

  if (error) {
    console.error("Erro ao carregar pedidos:", error.message);
  }

  const pedidos: Pedido[] = data ?? [];

  let vendas = 0;
  let bruto = 0;
  let taxas = 0;
  let tarifas = 0;
  let liquido = 0;
  let pendentes = 0;
  let reembolsados = 0;
  let reembolsadoBruto = 0;

  for (const p of pedidos) {
    if (p.status === "paid") {
      vendas += 1;
      bruto += cents(p.amount);
      taxas += cents(p.platform_fee);
      tarifas += cents(p.provider_fee);
      liquido += cents(p.seller_amount);
    } else if (p.status === "pending") {
      pendentes += 1;
    } else if (p.status === "refunded") {
      reembolsados += 1;
      reembolsadoBruto += cents(p.amount);
    }
  }

  const cards = [
    { rotulo: "Vendas confirmadas", valor: String(vendas) },
    { rotulo: "Valor bruto", valor: formatBRL(bruto) },
    { rotulo: "Taxas do LinkForge", valor: formatBRL(taxas) },
    { rotulo: "Tarifas do provedor", valor: formatBRL(tarifas) },
    {
      rotulo: "Líquido do vendedor",
      valor: formatBRL(liquido),
      destaque: true,
    },
    { rotulo: "Pedidos pendentes", valor: String(pendentes) },
  ];

  const historico = pedidos.slice(0, LINHAS_HISTORICO);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07060d] text-white">
      <div className="pointer-events-none absolute -top-48 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[130px]" />

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-8 md:px-8 md:pt-12">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
        >
          <span aria-hidden>←</span> Voltar ao dashboard
        </Link>

        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Financeiro
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">
          Resumo das vendas reais feitas pelas suas páginas. Só pedidos pagos
          entram nos totais.
        </p>

        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Sua carteira</h2>

            <p className="mt-1 text-sm text-white/45">
              Valores calculados a partir das movimentações registradas após
              a confirmação dos pagamentos.
            </p>
          </div>

          {saldoError || !saldo ? (
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
              <p>
                Falha ao carregar saldo:{" "}
                {saldoError?.message || "A função não retornou dados."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                {
                  label: "Saldo disponível",
                  value: saldo.available_balance,
                  highlight: true,
                },
                {
                  label: "Total recebido",
                  value: saldo.total_received,
                },
                {
                  label: "Valor reservado",
                  value: saldo.reserved_balance,
                },
                {
                  label: "Total sacado",
                  value: saldo.total_withdrawn,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl border p-4 ${
                    item.highlight
                      ? "border-emerald-400/25 bg-emerald-400/[0.07]"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <p className="text-xs text-white/50">
                    {item.label}
                  </p>

                  <p className="mt-2 text-xl font-bold tracking-tight">
                    {formatBRL(cents(item.value))}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FORMULÁRIO DE SAQUE */}
        <FormularioSaque />

        <section className="mt-8">
          <h2 className="text-lg font-semibold">
            Movimentações da carteira
          </h2>

          {movimentacoesError ? (
            <p className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
              Falha ao carregar movimentações:{" "}
              {movimentacoesError.message}
            </p>
          ) : movimentacoes.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-white/45">
              Nenhuma movimentação registrada ainda.
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {movimentacoes.map((item) => {
                const entrada =
                  item.type === "sale_credit" ||
                  item.type === "withdrawal_reversal";

                return (
                  <article
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">
                        {TIPO_MOVIMENTACAO[item.type] ||
                          "Movimentação"}
                      </p>

                      <p className="mt-1 truncate text-xs text-white/40">
                        {item.description ||
                          formatarData(item.created_at)}
                      </p>
                    </div>

                    <p
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        entrada
                          ? "text-emerald-300"
                          : "text-white/75"
                      }`}
                    >
                      {entrada ? "+" : "−"}
                      {formatBRL(cents(item.amount))}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"
          >
            Falha ao carregar pedidos: {error.message}
          </div>
        )}

        <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {cards.map((card) => (
            <div
              key={card.rotulo}
              className={`rounded-2xl border p-4 md:p-5 ${
                card.destaque
                  ? "border-violet-400/30 bg-gradient-to-br from-violet-500/15 to-violet-900/5"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <p className="text-xs text-white/50 md:text-sm">
                {card.rotulo}
              </p>

              <p className="mt-2 text-xl font-bold tracking-tight md:text-2xl">
                {card.valor}
              </p>
            </div>
          ))}
        </section>

        {reembolsados > 0 && (
          <p className="mt-4 text-sm text-white/50">
            {reembolsados} pedido(s) reembolsado(s), somando{" "}
            {formatBRL(reembolsadoBruto)}, não entram nos totais acima.
          </p>
        )}

        <p className="mt-4 text-xs leading-5 text-white/35">
          A tarifa do provedor só aparece quando informada por ele. O líquido
          é o valor bruto menos a taxa do LinkForge e a tarifa do provedor.
        </p>

        <section className="mt-10">
          <h2 className="text-lg font-semibold">
            Histórico de pedidos
          </h2>

          {pedidos.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
              <p className="font-semibold">Nenhum pedido ainda</p>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/55">
                As vendas feitas pelas suas páginas de produto vão aparecer
                aqui assim que o pagamento estiver liberado na plataforma.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {historico.map((p) => {
                const status = isOrderStatus(p.status)
                  ? p.status
                  : null;

                return (
                  <article
                    key={p.id}
                    className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:grid-cols-[1.6fr_1fr_0.8fr_0.8fr_0.9fr] md:items-center md:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {p.product_title || "Produto"}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-white/45">
                        {p.buyer_name || "Comprador"} ·{" "}
                        {formatarData(p.paid_at ?? p.created_at)}
                      </p>
                    </div>

                    <div>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                          status
                            ? COR_STATUS[status]
                            : COR_STATUS.cancelled
                        }`}
                      >
                        {status
                          ? ORDER_STATUS_LABELS[status]
                          : p.status}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm md:block">
                      <span className="text-white/40 md:hidden">
                        Bruto
                      </span>
                      <span>{formatBRL(cents(p.amount))}</span>
                    </div>

                    <div className="flex justify-between text-sm md:block">
                      <span className="text-white/40 md:hidden">
                        Taxa
                      </span>
                      <span className="text-white/70">
                        {formatBRL(cents(p.platform_fee))}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm font-semibold md:block">
                      <span className="font-normal text-white/40 md:hidden">
                        Líquido
                      </span>
                      <span>
                        {formatBRL(cents(p.seller_amount))}
                      </span>
                    </div>
                  </article>
                );
              })}

              {pedidos.length > LINHAS_HISTORICO && (
                <p className="pt-2 text-center text-xs text-white/40">
                  Mostrando os {LINHAS_HISTORICO} pedidos mais recentes.
                </p>
              )}

              {pedidos.length >= LIMITE_CONSULTA && (
                <p className="text-center text-xs text-white/40">
                  Os totais consideram os {LIMITE_CONSULTA} pedidos mais
                  recentes.
                </p>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
