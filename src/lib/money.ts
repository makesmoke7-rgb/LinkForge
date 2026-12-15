// Utilitários de dinheiro do LinkForge.
// Regra: todo cálculo é feito em CENTAVOS (inteiros). Reais só aparecem
// na entrada (pages.price) e na gravação em colunas numeric do banco.

/** Limites aceitos pela CashinPay para cobranças Pix. */
export const MIN_PIX_CENTS = 500;
export const MAX_PIX_CENTS = 1_000_000;

/** Teto geral de segurança por pedido. */
export const MAX_ORDER_CENTS = 10_000_000;

export type OrderAmounts = {
  /** Valor bruto cobrado do comprador. */
  grossCents: number;
  /** Porcentagem da taxa do LinkForge usada no cálculo (snapshot). */
  feePercentage: number;
  /** Taxa do LinkForge. */
  platformFeeCents: number;
  /** Tarifa do provedor, quando aplicável (0 se desconhecida). */
  providerFeeCents: number;
  /** Valor líquido do vendedor. */
  sellerCents: number;
};

/** Converte reais (number ou string do banco) em centavos inteiros. Retorna null se inválido. */
export function reaisToCents(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

/** Converte centavos em reais com 2 casas, para gravar em colunas numeric. */
export function centsToReais(cents: number): number {
  if (!Number.isInteger(cents)) throw new Error("Valor em centavos deve ser inteiro.");
  return cents / 100;
}

/** Formata centavos como moeda brasileira. */
export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * Calcula bruto, taxa da plataforma, tarifa do provedor e líquido.
 * Arredondamento: meio centavo para cima, sobre a taxa da plataforma.
 */
export function calculateOrderAmounts(input: {
  grossCents: number;
  feePercentage: number;
  providerFeeCents?: number;
}): OrderAmounts {
  const { grossCents, feePercentage, providerFeeCents = 0 } = input;

  if (!Number.isInteger(grossCents) || grossCents <= 0) {
    throw new Error("O valor do pedido deve ser maior que zero.");
  }
  if (grossCents > MAX_ORDER_CENTS) {
    throw new Error("O valor do pedido excede o limite permitido.");
  }
  if (!Number.isFinite(feePercentage) || feePercentage < 0 || feePercentage > 100) {
    throw new Error("Porcentagem de taxa inválida.");
  }
  if (!Number.isInteger(providerFeeCents) || providerFeeCents < 0) {
    throw new Error("Tarifa do provedor inválida.");
  }

  // Porcentagem em pontos-base (1% = 100) para evitar erro de ponto flutuante.
  const basisPoints = Math.round(feePercentage * 100);
  const platformFeeCents = Math.floor((grossCents * basisPoints + 5000) / 10000);
  const sellerCents = grossCents - platformFeeCents - providerFeeCents;

  if (sellerCents < 0) {
    throw new Error("As taxas excedem o valor do pedido.");
  }

  return { grossCents, feePercentage, platformFeeCents, providerFeeCents, sellerCents };
}
