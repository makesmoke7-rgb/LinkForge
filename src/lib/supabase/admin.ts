import { createClient } from "@supabase/supabase-js";

// Cliente administrativo do Supabase. USE SOMENTE NO SERVIDOR
// (Server Actions, Route Handlers, Server Components).
// Ele ignora as regras de RLS, então nunca importe este arquivo
// em componentes "use client" nem envie o resultado cru ao navegador.
//
// A chave vem do Secret SUPABASE_SECRET_KEY (sem prefixo NEXT_PUBLIC_).
// Ela é lida dentro da função, no momento do uso, e nunca fica em constante global.
export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("createAdminClient não pode ser usado no navegador.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Configuração do servidor incompleta (Supabase admin).");
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
