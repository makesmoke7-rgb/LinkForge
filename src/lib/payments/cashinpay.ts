import crypto from "node:crypto";
import {
  InvalidWebhookSignatureError,
  ProviderDisabledError,
  type CreateChargeInput,
  type CreateChargeResult,
  type PaymentProvider,
  type ProviderWebhookEvent,
} from "@/lib/payments/provider";

const DEFAULT_BASE_URL = "https://api.cashinpaybr.com/api/v1";
const MIN_CENTS = 500; // R$ 5,00
const MAX_CENTS = 1_000_000; // R$ 10.000,00
const TIMEOUT_MS = 30_000;

type PixData = {
  id?: string;
  status?: string;
  pix?: { qrcode?: string; copy_paste?: string };
};

function baseUrl(): string {
  const url = (process.env.CASHINPAY_API_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  if (!/^https:\/\//i.test(url)) throw new Error("CASHINPAY_API_URL deve usar HTTPS.");
  return url;
}

async function api(
  path: string,
  init: { method: "GET" | "POST"; body?: unknown },
): Promise<{ status: number; json: { success?: boolean; data?: PixData; error?: { code?: string } } }> {
  const apiKey = process.env.CASHINPAY_API_KEY;
  if (!apiKey) throw new ProviderDisabledError("cashinpay");

  const res = await fetch(`${baseUrl()}${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });

  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

function toResult(data: PixData | undefined, fallbackId: string): CreateChargeResult {
  const copy = data?.pix?.copy_paste || data?.pix?.qrcode;
  if (!copy) throw new Error("CashinPay não devolveu o código PIX.");
  return { providerPaymentId: data?.id || fallbackId, pixCopyPaste: copy };
}

class CashinPayProvider implements PaymentProvider {
  readonly name = "cashinpay";

  get enabled(): boolean {
    return !!process.env.CASHINPAY_API_KEY && !!process.env.CASHINPAY_WEBHOOK_SECRET;
  }

  async createCharge(input: CreateChargeInput): Promise<CreateChargeResult> {
    if (!this.enabled) throw new ProviderDisabledError(this.name);

    if (input.amountCents < MIN_CENTS || input.amountCents > MAX_CENTS) {
      throw new Error("Valor fora dos limites da CashinPay (R$ 5,00 a R$ 10.000,00).");
    }
    if (!input.buyer.phone) throw new Error("Telefone do comprador é obrigatório na CashinPay.");
    if (!input.buyer.document) throw new Error("CPF do comprador é obrigatório na CashinPay.");

    const { status, json } = await api("/transactions", {
      method: "POST",
      body: {
        amount: input.amountCents / 100,
        transaction_id: input.orderId,
        description: input.description,
        customer: {
          name: input.buyer.name,
          email: input.buyer.email,
          phone: input.buyer.phone,
          document: input.buyer.document,
        },
      },
    });

    if (status === 201 || status === 200) return toResult(json.data, input.orderId);

    if (status === 409) {
      const existing = await api(`/transactions/${encodeURIComponent(input.orderId)}`, {
        method: "GET",
      });
      if (existing.status === 200 && existing.json.data?.status === "pending") {
        return toResult(existing.json.data, input.orderId);
      }
      throw new Error("Cobrança já existente e não está mais pendente.");
    }

    throw new Error(`CashinPay recusou a cobrança (HTTP ${status}, ${json.error?.code ?? "sem_codigo"}).`);
  }

  async parseWebhook(rawBody: string, headers: Headers): Promise<ProviderWebhookEvent | null> {
    const secret = process.env.CASHINPAY_WEBHOOK_SECRET;
    if (!secret) throw new ProviderDisabledError(this.name);

    const signature = headers.get("x-cashinpay-signature") || "";
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new InvalidWebhookSignatureError();
    }

    let event: {
      event?: string;
      data?: { id?: string; amount?: { cents?: number }; paid_at?: string };
    };
    try {
      event = JSON.parse(rawBody);
    } catch {
      return null;
    }

    const id = event.data?.id;
    if (!id || typeof id !== "string") return null;

    if (event.event === "transaction.paid") {
      return {
        providerPaymentId: id,
        status: "paid",
        occurredAt: event.data?.paid_at,
        amountCents: Number.isInteger(event.data?.amount?.cents)
          ? event.data?.amount?.cents
          : undefined,
      };
    }
    if (event.event === "transaction.expired") {
      return { providerPaymentId: id, status: "cancelled" };
    }
    return null;
  }

  async refund(_providerPaymentId: string, _amountCents: number): Promise<void> {
    throw new Error("Reembolso via API não é suportado pela CashinPay. Faça pelo painel.");
  }
}

export function getPaymentProvider(): PaymentProvider {
  return new CashinPayProvider();
}

// Consulta a cobrança para mostrar o Pix na página do pedido.
export async function getPixCharge(
  orderId: string,
): Promise<{ status: string; copyPaste: string | null } | null> {
  if (!process.env.CASHINPAY_API_KEY) return null;
  const { status, json } = await api(`/transactions/${encodeURIComponent(orderId)}`, {
    method: "GET",
  });
  if (status !== 200 || !json.data) return null;
  return {
    status: String(json.data.status ?? ""),
    copyPaste: json.data.pix?.copy_paste || json.data.pix?.qrcode || null,
  };
}
