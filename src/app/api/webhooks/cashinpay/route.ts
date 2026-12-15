
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPaymentProvider } from "@/lib/payments/cashinpay";
import {
  InvalidWebhookSignatureError,
  ProviderDisabledError,
} from "@/lib/payments/provider";
import { isOrderStatus } from "@/lib/orders/status";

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

  if (
    !UUID_RE.test(event.providerPaymentId) ||
    !isOrderStatus(event.status) ||
    !["paid", "cancelled"].includes(event.status)
  ) {
    return NextResponse.json({ received: true });
  }

  const admin = createAdminClient();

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

  return NextResponse.json({
    received: true,
    result: data,
  });
}
