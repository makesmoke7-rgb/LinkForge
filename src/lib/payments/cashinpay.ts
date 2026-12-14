// Esqueleto da CashinPay. DESATIVADO nesta etapa.
// Nenhum método faz chamada de rede e a CASHINPAY_API_KEY NÃO é lida aqui.
// A integração real será implementada depois, quando o responsável adulto
// autorizar e a documentação da API estiver disponível.

import {
  ProviderDisabledError,
  type CreateChargeInput,
  type CreateChargeResult,
  type PaymentProvider,
  type ProviderWebhookEvent,
} from "@/lib/payments/provider";

class CashinPayProvider implements PaymentProvider {
  readonly name = "cashinpay";
  readonly enabled = false;

  async createCharge(_input: CreateChargeInput): Promise<CreateChargeResult> {
    throw new ProviderDisabledError(this.name);
  }

  async parseWebhook(_rawBody: string, _headers: Headers): Promise<ProviderWebhookEvent> {
    // Desativado: nenhum webhook pode confirmar pagamento nesta etapa.
    throw new ProviderDisabledError(this.name);
  }

  async refund(_providerPaymentId: string, _amountCents: number): Promise<void> {
    throw new ProviderDisabledError(this.name);
  }
}

export function getPaymentProvider(): PaymentProvider {
  return new CashinPayProvider();
}
