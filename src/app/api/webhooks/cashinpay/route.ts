
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPaymentProvider } from "@/lib/payments/cashinpay";
import {
  InvalidWebhookSignatureError,
  ProviderDisabledError,
} from "@/lib/payments/provider";
import { isOrderStatus } from "@/lib/orders/status";
import { avisarVendedorDaVenda } from "@/lib/orders/notificar-venda";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const rawBody = await request.text();
  const provider = getPaymentProvider();

  let event;

  try {
    event = await provider.parseWebhook(rawBody, request.headers);
  } catch (error) {
    if (error instanceof InvalidWebhookSignatureError) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 },
      );
    }

    if (error instanceof ProviderDisabledError) {
      return NextResponse.json(
        { error: "Unavailable" },
        { status: 503 },
      );
    }

    console.error(
      "Erro no webhook CashinPay:",
      error instanceof Error ? error.message : "desconhecido",
    );

    return NextResponse.json({ error: "Error" }, { status: 500 });
  }

  if (!event) {
    return NextResponse.json({ received: true });
  }

  if (!["paid", "cancelled"].includes(event.status)) {
    return NextResponse.json({
      received: true,
      result: "event_ignored",
    });
  }

  const admin = createAdminClient();

  // 1. Primeiro verifica se o pagamento é de uma assinatura Pro.
  const { data: assinaturaPagamento, error: consultaError } =
    await admin
      .from("subscription_payments")
      .select("id, amount_cents, status")
      .eq("provider_payment_id", event.providerPaymentId)
      .maybeSingle();

  if (consultaError) {
    console.error(
      "Erro ao consultar pagamento da assinatura:",
      consultaError.message,
    );

    return NextResponse.json(
      { error: "Subscription lookup failed" },
      { status: 500 },
    );
  }

  if (assinaturaPagamento) {
    // Evento de cancelamento: não ativa o plano.
    if (event.status === "cancelled") {
      if (assinaturaPagamento.status === "paid") {
        return NextResponse.json({
          received: true,
          result: "subscription_already_paid",
        });
      }

      const { error } = await admin
        .from("subscription_payments")
        .update({
          status: "cancelled",
          updated_at: new Date().toISOString(),
        })
        .eq("id", assinaturaPagamento.id)
        .eq("status", "pending");

      if (error) {
        console.error(
          "Erro ao cancelar pagamento Pro:",
          error.message,
        );

        return NextResponse.json(
          { error: "Subscription cancellation failed" },
          { status: 500 },
        );
      }

      return NextResponse.json({
        received: true,
        result: "subscription_cancelled",
      });
    }

    // Evento pago: exige exatamente R$ 29,99.
    if (
      assinaturaPagamento.amount_cents !== 2999 ||
      event.amountCents !== 2999
    ) {
      console.error(
        "Webhook de assinatura com valor divergente:",
        event.providerPaymentId,
      );

      return NextResponse.json(
        { error: "Subscription amount mismatch" },
        { status: 400 },
      );
    }

    if (assinaturaPagamento.status === "paid") {
      return NextResponse.json({
        received: true,
        result: "subscription_already_paid",
      });
    }

    if (assinaturaPagamento.status !== "pending") {
      return NextResponse.json({
        received: true,
        result: "subscription_not_pending",
      });
    }

    const { data, error } = await admin.rpc(
      "activate_pro_subscription",
      {
        p_payment_id: assinaturaPagamento.id,
        p_provider_payment_id: event.providerPaymentId,
      },
    );

    if (error || data !== true) {
      console.error(
        "Erro ao ativar assinatura Pro:",
        error?.message ?? "Ativação não confirmada",
      );

      return NextResponse.json(
        { error: "Subscription activation failed" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      received: true,
      result: "subscription_activated",
    });
  }

  // 2. Não é assinatura: valida e processa como pedido normal.
  if (
    !UUID_RE.test(event.providerPaymentId) ||
    !isOrderStatus(event.status)
  ) {
    return NextResponse.json({
      received: true,
      result: "invalid_order_event",
    });
  }

  const { data, error } = await admin.rpc(
    "process_cashinpay_webhook",
    {
      p_order_id: event.providerPaymentId,
      p_event_status: event.status,
      p_amount_cents: event.amountCents ?? null,
    },
  );

  if (error) {
    console.error(
      "Erro ao processar pagamento e carteira:",
      error.message,
    );

    return NextResponse.json(
      { error: "Processing failed" },
      { status: 500 },
    );
  }

  if (data === "amount_mismatch") {
    console.error(
      "Webhook CashinPay: valor divergente.",
      event.providerPaymentId,
    );
  }

  // Avisa o vendedor por e-mail. Falha no e-mail nunca derruba o webhook.
  if (event.status === "paid" && data !== "amount_mismatch") {
    try {
      await avisarVendedorDaVenda(admin, event.providerPaymentId);
    } catch (e) {
      console.error(
        "Erro ao avisar o vendedor:",
        e instanceof Error ? e.message : "desconhecido",
      );
    }
  }

  return NextResponse.json({
    received: true,
    result: data,
  });
}
