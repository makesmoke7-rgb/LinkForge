import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPaymentProvider } from "@/lib/payments/cashinpay";
import { InvalidWebhookSignatureError, ProviderDisabledError } from "@/lib/payments/provider";
import { assertTransition, isOrderStatus, statusTimestamps } from "@/lib/orders/status";
import { reaisToCents } from "@/lib/money";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const rawBody = await request.text();
  const provider = getPaymentProvider();

  let event;
  try {
    event = await provider.parseWebhook(rawBody, request.headers);
  } catch (e) {
    if (e instanceof InvalidWebhookSignatureError) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
    if (e instanceof ProviderDisabledError) {
      return NextResponse.json({ error: "Unavailable" }, { status: 503 });
    }
    console.error("Erro no webhook CashinPay:", e instanceof Error ? e.message : "desconhecido");
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }

  if (!event) return NextResponse.json({ received: true });

  if (!UUID_RE.test(event.providerPaymentId) || !isOrderStatus(event.status)) {
    return NextResponse.json({ received: true });
  }

  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select("id, status, amount, payment_provider")
    .eq("id", event.providerPaymentId)
    .eq("payment_provider", provider.name)
    .maybeSingle();

  if (error) {
    console.error("Webhook: erro ao buscar pedido:", error.message);
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
  if (!order) return NextResponse.json({ received: true });

  if (order.status !== "pending") return NextResponse.json({ received: true });

  if (event.status === "paid") {
    const esperado = reaisToCents(order.amount);
    if (esperado === null || event.amountCents !== esperado) {
      console.error("Webhook: valor divergente no pedido", order.id);
      await admin.from("order_events").insert({
        order_id: order.id,
        event_type: "amount_mismatch",
        to_status: null,
        actor: "provider",
        details: { esperado, recebido: event.amountCents ?? null },
      });
      return NextResponse.json({ received: true });
    }
  }

  assertTransition("pending", event.status);
  const { data: atualizado, error: upError } = await admin
    .from("orders")
    .update({ status: event.status, ...statusTimestamps(event.status) })
    .eq("id", order.id)
    .eq("status", "pending")
    .select("id");

  if (upError) {
    console.error("Webhook: erro ao atualizar pedido:", upError.message);
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }

  if (atualizado && atualizado.length > 0) {
    await admin.from("order_events").insert({
      order_id: order.id,
      event_type: event.status === "paid" ? "paid" : "expired",
      to_status: event.status,
      actor: "provider",
      details: { provider: provider.name },
    });
  }

  return NextResponse.json({ received: true });
}
