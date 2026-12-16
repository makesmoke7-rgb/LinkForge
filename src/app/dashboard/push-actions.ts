"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { base64urlParaBytes } from "@/lib/base64url";
import { enderecoPushValido, enviarPushParaUsuario } from "@/lib/push";

type Resposta = { ok: boolean; mensagem?: string };

const MAX_APARELHOS = 10;

async function usuarioLogado() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function salvarInscricaoPush(entrada: {
  endpoint: string;
  p256dh: string;
  auth: string;
}): Promise<Resposta> {
  const user = await usuarioLogado();

  if (!user) return { ok: false, mensagem: "Faça login novamente." };

  const endpoint = String(entrada?.endpoint ?? "");
  const p256dh = String(entrada?.p256dh ?? "");
  const auth = String(entrada?.auth ?? "");

  let chaveValida = false;

  try {
    const chave = base64urlParaBytes(p256dh);
    chaveValida = chave.length === 65 && chave[0] === 4;
    chaveValida = chaveValida && base64urlParaBytes(auth).length === 16;
  } catch {
    chaveValida = false;
  }

  if (endpoint.length > 1000 || !enderecoPushValido(endpoint) || !chaveValida) {
    return { ok: false, mensagem: "Este aparelho não é compatível." };
  }

  const admin = createAdminClient();

  const { data: existente } = await admin
    .from("push_subscriptions")
    .select("id")
    .eq("endpoint", endpoint)
    .maybeSingle();

  if (!existente) {
    const { count } = await admin
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id);

    if ((count ?? 0) >= MAX_APARELHOS) {
      return {
        ok: false,
        mensagem: "Você já ativou os avisos em aparelhos demais.",
      };
    }
  }

  // Se o mesmo aparelho já estava ligado a outra conta, passa para esta.
  const { error } = await admin
    .from("push_subscriptions")
    .upsert(
      { user_id: user.id, endpoint, p256dh, auth },
      { onConflict: "endpoint" },
    );

  if (error) {
    console.error("Erro ao salvar inscrição de push:", error.message);
    return { ok: false, mensagem: "Não foi possível ativar os avisos." };
  }

  return { ok: true };
}

export async function removerInscricaoPush(
  endpoint: string,
): Promise<Resposta> {
  const user = await usuarioLogado();

  if (!user) return { ok: false, mensagem: "Faça login novamente." };

  const admin = createAdminClient();

  const { error } = await admin
    .from("push_subscriptions")
    .delete()
    .eq("user_id", user.id)
    .eq("endpoint", String(endpoint ?? ""));

  if (error) {
    console.error("Erro ao remover inscrição de push:", error.message);
    return { ok: false, mensagem: "Não foi possível desativar os avisos." };
  }

  return { ok: true };
}

export async function enviarPushTeste(): Promise<Resposta> {
  const user = await usuarioLogado();

  if (!user) return { ok: false, mensagem: "Faça login novamente." };

  const enviados = await enviarPushParaUsuario(
    createAdminClient(),
    user.id,
    {
      title: "Teste do LINKFORGE",
      body: "Tudo certo! Você vai receber um aviso assim a cada venda.",
      url: "/dashboard/pedidos",
      tag: "teste",
    },
  );

  if (enviados === 0) {
    return {
      ok: false,
      mensagem:
        "Não consegui enviar. Confira se as chaves de push estão cadastradas no servidor.",
    };
  }

  return { ok: true };
}
