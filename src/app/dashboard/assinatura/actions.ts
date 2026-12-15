
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPaymentProvider } from "@/lib/payments/cashinpay";

export type PixSubscriptionResult = {
  success: boolean;
  message: string;
  pix?: string;
};

function cpfValido(cpf: string) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;

  const calcular = (base: string, peso: number) => {
    let soma = 0;

    for (let i = 0; i < base.length; i++) {
      soma += Number(base[i]) * (peso - i);
    }

    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return (
    calcular(cpf.slice(0, 9), 10) === Number(cpf[9]) &&
    calcular(cpf.slice(0, 10), 11) === Number(cpf[10])
  );
}

export async function criarPixAssinatura(
  _previousState: PixSubscriptionResult,
  formData: FormData,
): Promise<PixSubscriptionResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Faça login novamente." };
  }

  const phone = String(formData.get("phone") || "").replace(/\D/g, "");
  const cpf = String(formData.get("cpf") || "").replace(/\D/g, "");

  if (phone.length < 10 || phone.length > 13) {
    return { success: false, message: "Informe um telefone válido com DDD." };
  }

  if (!cpfValido(cpf)) {
    return { success: false, message: "O CPF informado é inválido." };
  }

  const provider = getPaymentProvider();

  if (!provider.enabled) {
    return {
      success: false,
      message: "O pagamento está temporariamente indisponível.",
    };
  }

  const admin = createAdminClient();

  const { data: assinatura } = await admin
    .from("user_subscriptions")
    .select("plan_id, status, expires_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (
    assinatura?.plan_id === "pro" &&
    assinatura.status === "active" &&
    assinatura.expires_at &&
    new Date(assinatura.expires_at).getTime() > Date.now()
  ) {
    return {
      success: false,
      message: "Sua assinatura Pro ainda está ativa.",
    };
  }

  const { data: pagamento, error: insertError } = await admin
    .from("subscription_payments")
    .insert({
      user_id: user.id,
      plan_id: "pro",
      amount_cents: 2999,
      payment_provider: "cashinpay",
      status: "pending",
    })
    .select("id")
    .single();

  if (insertError || !pagamento) {
    console.error("Erro ao criar pagamento Pro:", insertError?.message);

    return {
      success: false,
      message: "Não foi possível iniciar o pagamento. Tente novamente.",
    };
  }

  try {
    const email = user.email;

    if (!email) {
      throw new Error("Sua conta não possui um e-mail válido.");
    }

    const nome =
      String(user.user_metadata?.full_name || user.user_metadata?.name || "")
        .trim()
        .slice(0, 120) || email.split("@")[0];

    const cobranca = await provider.createCharge({
      orderId: pagamento.id,
      amountCents: 2999,
      currency: "BRL",
      description: "Assinatura LINKFORGE Pro - 30 dias",
      buyer: {
        name: nome,
        email,
        phone,
        document: cpf,
      },
      idempotencyKey: pagamento.id,
    });

    if (!cobranca.pixCopyPaste) {
      throw new Error("A CashinPay não retornou o código Pix.");
    }

    const { error: updateError } = await admin
      .from("subscription_payments")
      .update({
        provider_payment_id: cobranca.providerPaymentId,
        pix_copy_paste: cobranca.pixCopyPaste,
        pix_qr_code: cobranca.pixCopyPaste,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pagamento.id)
      .eq("status", "pending");

    if (updateError) {
      throw new Error("Não foi possível salvar os dados do Pix.");
    }

    return {
      success: true,
      message: "Pix gerado! Pague para ativar seu LINKFORGE Pro.",
      pix: cobranca.pixCopyPaste,
    };
  } catch (error) {
    console.error(
      "Erro ao gerar Pix da assinatura:",
      error instanceof Error ? error.message : "desconhecido",
    );

    await admin
      .from("subscription_payments")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString(),
      })
      .eq("id", pagamento.id)
      .eq("status", "pending");

    return {
      success: false,
      message: "Não foi possível gerar o Pix. Tente novamente.",
    };
  }
}
