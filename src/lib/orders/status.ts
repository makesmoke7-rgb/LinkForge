// Estados dos pedidos do LinkForge e transições permitidas.
// Devem espelhar o CHECK de orders.status no banco:
// 'pending', 'paid', 'cancelled', 'refunded'.

export const ORDER_STATUSES = ["pending", "paid", "cancelled", "refunded"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Rótulos em português para a interface. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendente",
  paid: "Pago",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
};

// pendente -> pago ou cancelado; pago -> reembolsado; demais são finais.
const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["paid", "cancelled"],
  paid: ["refunded"],
  cancelled: [],
  refunded: [],
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(`Transição de pedido não permitida: ${from} -> ${to}.`);
  }
}

export function isFinalStatus(status: OrderStatus): boolean {
  return TRANSITIONS[status].length === 0;
}

/** Só pedidos pagos entram no total de vendas do vendedor. */
export function countsAsRevenue(status: OrderStatus): boolean {
  return status === "paid";
}

/** Colunas de data a preencher ao entrar em um estado. */
export function statusTimestamps(
  to: OrderStatus,
  at: Date = new Date(),
): { paid_at?: string; cancelled_at?: string; refunded_at?: string } {
  const iso = at.toISOString();
  if (to === "paid") return { paid_at: iso };
  if (to === "cancelled") return { cancelled_at: iso };
  if (to === "refunded") return { refunded_at: iso };
  return {};
}
