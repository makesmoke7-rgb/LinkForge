import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatBRL, reaisToCents } from "@/lib/money";
import { getPixCharge } from "@/lib/payments/cashinpay";
import { isOrderStatus } from "@/lib/orders/status";
import PixAcoes from "./pix-acoes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pagamento Pix",
  robots: { index: false, follow: false },
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_RE = /^[a-z0-9-]{1,80}$/;

function validarCor(cor: string | null | undefined, padrao: string) {
  return cor && /^#[0-9a-fA-F]{6}$/.test(cor) ? cor : padrao;
}

export default async function PedidoPage({
  params,
}: {
  params: Promise<{ slug: string; orderId: string }>;
}) {
  const { slug, orderId } = await params;

  if (!SLUG_RE.test(slug) || !UUID_RE.test(orderId)) notFound();

  const admin = createAdminClient();

  const { data: pedido } = await admin
    .from("orders")
    .select("id, status, amount, product_title, page_id")
    .eq("id", orderId)
    .maybeSingle();

  if (!pedido) notFound();

  const { data: pagina } = await admin
    .from("pages")
    .select(
      "slug, background_color, primary_color, button_url, seller_whatsapp"
    )
    .eq("id", pedido.page_id)
    .maybeSingle();

  if (!pagina || pagina.slug !== slug) notFound();

  const status = isOrderStatus(pedido.status) ? pedido.status : "pending";
  const cents = reaisToCents(pedido.amount) ?? 0;
  const accent = validarCor(pagina.primary_color, "#a78bfa");
  const background = validarCor(pagina.background_color, "#08090d");
  let contatoVendedor: string | null = null;

  // O WhatsApp do vendedor (obrigatório no produto) é a fonte principal.
  const whatsappVendedor =
    typeof pagina.seller_whatsapp === "string"
      ? pagina.seller_whatsapp.replace(/\D/g, "")
      : "";

  if (/^55[1-9][0-9]9?[0-9]{8}$/.test(whatsappVendedor)) {
    contatoVendedor = `https://wa.me/${whatsappVendedor}`;
  } else if (typeof pagina.button_url === "string") {
    // Reserva para páginas antigas que só tinham um link wa.me em button_url.
    try {
      const url = new URL(pagina.button_url);
      const host = url.hostname.toLowerCase();
      if (host === "wa.me" || host.endsWith(".wa.me") || host === "api.whatsapp.com" || host === "web.whatsapp.com") {
        const numero = url.pathname.replace(/\D/g, "") || url.searchParams.get("phone")?.replace(/\D/g, "") || "";
        if (numero) contatoVendedor = `https://wa.me/${numero}`;
      }
    } catch {
      contatoVendedor = null;
    }
  }

  let codigoPix: string | null = null;

  if (status === "pending") {
    try {
      const cobranca = await getPixCharge(pedido.id);
      codigoPix = cobranca?.copyPaste ?? null;
    } catch (e) {
      console.error(
        "Erro ao consultar Pix:",
        e instanceof Error ? e.message : "desconhecido",
      );
    }
  }

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white selection:bg-white/20"
      style={{
        background: `
          radial-gradient(ellipse at 15% 5%, ${accent}22, transparent 38%),
          radial-gradient(ellipse at 90% 80%, ${accent}14, transparent 40%),
          ${background}
        `,
      }}
    >
      <div className="relative z-10 mx-auto w-full max-w-lg px-5 py-10 sm:py-16">
        <div className="rounded-3xl border border-white/10 bg-black/30 p-6 backdrop-blur sm:p-8">
          <p
            className="mb-3 text-xs font-semibold uppercase tracking-[0.25em]"
            style={{ color: accent }}
          >
            Pagamento via Pix
          </p>

          <h1 className="text-2xl font-black leading-tight tracking-tight">
            {pedido.product_title}
          </h1>

          <p className="mt-5 text-sm text-white/55">Total</p>
          <p
            className="mt-1 text-4xl font-black tracking-tight"
            style={{ color: accent }}
          >
            {formatBRL(cents)}
          </p>

          {status === "pending" && codigoPix && (
            <>
              <p className="mt-6 text-sm leading-6 text-white/65">
                Copie o cÃ³digo abaixo e pague no app do seu banco, na opÃ§Ã£o
                Pix &quot;copia e cola&quot;.
              </p>
              <PixAcoes codigo={codigoPix} aguardando cor={accent} />
            </>
          )}

          {status === "pending" && !codigoPix && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="font-semibold">NÃ£o foi possÃ­vel carregar o Pix</p>
              <p className="mt-2 text-sm leading-6 text-white/60">
                Recarregue esta pÃ¡gina em alguns instantes. Se continuar, volte
                e inicie a compra novamente.
              </p>
            </div>
          )}

          {status === "paid" && (
            <div className="mt-6 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-5">
              <p className="font-semibold text-emerald-200">
                Pagamento confirmado â
              </p>
              <p className="mt-2 text-sm leading-6 text-emerald-100/75">
                Obrigado pela compra! Seu pagamento foi confirmado. Entre em contato com o vendedor para combinar os prÃ³ximos passos.
              </p>
              {contatoVendedor && (
                <a
                  href={contatoVendedor}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  Falar com o vendedor pelo WhatsApp
                </a>
              )}
            </div>
          )}

          {status === "cancelled" && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="font-semibold">Pedido cancelado ou expirado</p>
              <p className="mt-2 text-sm leading-6 text-white/60">
                Nenhum valor foi cobrado. VocÃª pode iniciar uma nova compra.
              </p>
              <a
                href={`/checkout/${slug}`}
                className="mt-4 inline-flex text-sm font-semibold underline-offset-4 hover:underline"
                style={{ color: accent }}
              >
                Tentar novamente
              </a>
            </div>
          )}

          {status === "refunded" && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="font-semibold">Pedido reembolsado</p>
              <p className="mt-2 text-sm leading-6 text-white/60">
                O valor deste pedido foi devolvido.
              </p>
            </div>
          )}
        </div>

        <a
          href={`/p/${slug}`}
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
        >
          <span aria-hidden>â</span> Voltar para a pÃ¡gina
        </a>
      </div>
    </main>
  );
}
