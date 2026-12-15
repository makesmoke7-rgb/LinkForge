// Contrato dos provedores de pagamento do LinkForge.
// Este arquivo só descreve tipos. Não faz chamadas de rede nem lê segredos.

import type { OrderStatus } from "@/lib/orders/status";

export type CreateChargeInput = {
  /** ID do pedido no LinkForge (orders.id). */
  orderId: string;
  /** Valor bruto em centavos. */
  amountCents: number;
  currency: "BRL";
  description: string;
  buyer: {
    name: string;
    email: string;
    phone?: string;
    /** CPF do comprador, só dígitos. Enviado ao provedor; não é gravado no banco. */
    document?: string;
  };
  /** Garante que repetir a chamada não gere duas cobranças. */
  idempotencyKey: string;
};

export type CreateChargeResult = {
  /** ID do pagamento no provedor (orders.provider_payment_id). */
  providerPaymentId: string;
  /** Link de pagamento, se o provedor fornecer. */
  paymentUrl?: string;
  /** Código "copia e cola", se o provedor fornecer. */
  pixCopyPaste?: string;
  expiresAt?: string;
};

export type ProviderWebhookEvent = {
  providerPaymentId: string;
  /** Estado já traduzido para os estados do LinkForge. */
  status: OrderStatus;
  occurredAt?: string;
  /** Tarifa cobrada pelo provedor, em centavos, quando informada. */
  providerFeeCents?: number;
  /** Valor pago segundo o provedor, em centavos. Conferir com o pedido. */
  amountCents?: number;
};

/** Assinatura do webhook ausente ou inválida. */
export class InvalidWebhookSignatureError extends Error {
  constructor() {
    super("Assinatura do webhook inválida.");
    this.name = "InvalidWebhookSignatureError";
  }
}

export interface PaymentProvider {
  readonly name: string;
  /** false enquanto a integração real não estiver configurada. */
  readonly enabled: boolean;

  createCharge(input: CreateChargeInput): Promise<CreateChargeResult>;

  /**
   * Valida a assinatura do webhook e devolve o evento.
   * DEVE lançar InvalidWebhookSignatureError se a assinatura for inválida.
   * Devolve null para eventos que não mudam o pedido.
   */
  parseWebhook(rawBody: string, headers: Headers): Promise<ProviderWebhookEvent | null>;

  refund(providerPaymentId: string, amountCents: number): Promise<void>;
}

/** Erro usado enquanto o provedor estiver desativado. */
export class ProviderDisabledError extends Error {
  constructor(providerName: string) {
    super(`O provedor de pagamento "${providerName}" ainda não está habilitado.`);
    this.name = "ProviderDisabledError";
  }
}
