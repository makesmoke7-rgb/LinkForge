
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MarcarPedidosVistos from "./marcar-vistos";

export const metadata: Metadata = {
  title: "Meus pedidos — LINKFORGE",
  robots: { index: false },
};

function dinheiro(valor: number | string | null) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(valor ?? 0));
}

function data(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default async function MeusPedidosPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: pedidos, error } = await supabase
    .from("orders")
    .select(
      "id, product_title, amount, status, buyer_name, buyer_email, buyer_phone, created_at, paid_at"
    )
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error("Erro ao carregar pedidos:", error.message);
  }

  return (
    <main className="min-h-screen bg-[#07060d] px-5 py-8 text-white md:px-8 md:py-12">
      <MarcarPedidosVistos />
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="text-sm text-white/55 hover:text-white"
        >
          ← Voltar ao painel
        </Link>

        <div className="mt-7">
          <p className="text-xs font-semibold uppercase tracking-[.25em] text-violet-300">
            Área do vendedor
          </p>

          <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
            Meus pedidos
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55">
            Acompanhe suas vendas e consulte os dados dos compradores
            quando o pagamento estiver confirmado.
          </p>
        </div>

        <div className="mt-7 rounded-2xl border border-violet-400/20 bg-violet-400/[0.07] p-5">
          <h2 className="font-semibold text-violet-100">
            Atenção às entregas
          </h2>
          <p className="mt-2 text-sm leading-6 text-white/65">
            Quando uma venda for confirmada, entre em Meus pedidos,
            consulte os dados do comprador e entre em contato para
            combinar a entrega ou confirmar o atendimento.
          </p>
        </div>

        {error ? (
          <div className="mt-8 rounded-2xl border border-rose-400/20 bg-rose-400/10 p-5 text-sm text-rose-200">
            Não foi possível carregar seus pedidos. Tente novamente em instantes.
          </div>
        ) : !pedidos || pedidos.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-white/15 p-8 text-center">
            <h2 className="font-semibold">Nenhum pedido encontrado</h2>
            <p className="mt-2 text-sm text-white/45">
              Quando alguém comprar pelas suas páginas, os pedidos aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {pedidos.map((pedido) => {
              const pago = pedido.status === "paid";
              const telefone = (pedido.buyer_phone || "").replace(/\D/g, "");
              const whatsapp = telefone
                ? telefone.startsWith("55") && (telefone.length === 12 || telefone.length === 13)
                  ? telefone
                  : `55${telefone}`
                : "";

              return (
                <article
                  key={pedido.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 md:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-white/40">Produto</p>
                      <h2 className="mt-1 text-lg font-semibold">
                        {pedido.product_title || "Produto"}
                      </h2>
                      <p className="mt-1 text-xs text-white/40">
                        Pedido realizado em {data(pedido.created_at)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        pago
                          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                          : "border-amber-400/25 bg-amber-400/10 text-amber-300"
                      }`}
                    >
                      {pago
                        ? "Pagamento confirmado"
                        : pedido.status === "pending"
                          ? "Aguardando pagamento"
                          : pedido.status === "refunded"
                            ? "Reembolsado"
                            : pedido.status === "cancelled"
                              ? "Cancelado"
                              : pedido.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-black/20 p-3">
                      <p className="text-xs text-white/40">Valor</p>
                      <p className="mt-1 font-semibold">
                        {dinheiro(pedido.amount)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-black/20 p-3">
                      <p className="text-xs text-white/40">
                        Data do pagamento
                      </p>
                      <p className="mt-1 text-sm">
                        {pedido.paid_at
                          ? data(pedido.paid_at)
                          : "Ainda não confirmado"}
                      </p>
                    </div>
                  </div>

                  {pago ? (
                    <div className="mt-5 border-t border-white/10 pt-5">
                      <p className="text-xs font-semibold uppercase tracking-[.18em] text-emerald-300">
                        Dados do comprador
                      </p>

                      <h3 className="mt-3 font-semibold">
                        {pedido.buyer_name || "Nome não informado"}
                      </h3>

                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl bg-black/20 p-3">
                          <p className="text-xs text-white/40">E-mail</p>
                          <p className="mt-1 break-all text-sm">
                            {pedido.buyer_email || "Não informado"}
                          </p>
                        </div>

                        <div className="rounded-xl bg-black/20 p-3">
                          <p className="text-xs text-white/40">Telefone</p>
                          <p className="mt-1 text-sm">
                            {pedido.buyer_phone || "Não informado"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3">
                        {whatsapp && (
                          <a
                            href={`https://wa.me/${whatsapp}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold hover:bg-emerald-500"
                          >
                            Entrar em contato pelo WhatsApp
                          </a>
                        )}

                        {pedido.buyer_email && (
                          <a
                            href={`mailto:${pedido.buyer_email}`}
                            className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white/80 hover:bg-white/5"
                          >
                            Enviar e-mail
                          </a>
                        )}
                      </div>

                      {!pedido.buyer_phone && !pedido.buyer_email && (
                        <p className="mt-3 text-sm text-amber-200">
                          O comprador não informou telefone ou e-mail.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/[0.05] p-4 text-sm text-amber-100/75">
                      Os dados de contato serão exibidos aqui depois
                      que o pagamento for confirmado.
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
