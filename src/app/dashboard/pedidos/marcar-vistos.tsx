"use client";

import { useEffect } from "react";

// Guarda no navegador a hora em que o vendedor abriu "Meus pedidos".
// O painel usa esse horário para avisar das vendas pagas depois dele.
export const COOKIE_PEDIDOS_VISTOS = "lf_pedidos_vistos";

export default function MarcarPedidosVistos() {
  useEffect(() => {
    document.cookie = `${COOKIE_PEDIDOS_VISTOS}=${Date.now()}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  return null;
}
