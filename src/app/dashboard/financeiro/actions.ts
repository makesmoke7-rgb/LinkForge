"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function solicitarSaque(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Faça login novamente." };
  }

  const valorTexto = String(formData.get("amount") || "").trim();
  const nome = String(formData.get("full_name") || "").trim();
  const cpf = String(formData.get("cpf") || "").trim();
  const pix = String(formData.get("pix_key") || "").trim();
  const whatsapp = String(formData.get("whatsapp") || "").trim();

  const valorNormalizado = valorTexto
    .replace(/\./g, "")
    .replace(",", ".");

  const valorEmReais = Number(valorNormalizado);

  if (
    !Number.isFinite(valorEmReais) ||
    valorEmReais <= 0 ||
    Math.round(valorEmReais * 100) !== valorEmReais * 100
  ) {
    return { success: false, message: "Informe um valor válido." };
  }

  // A carteira trabalha com centavos inteiros.
  const valorEmCentavos = Math.round(valorEmReais * 100);

  const { error } = await supabase.rpc("request_withdrawal", {
    p_amount: valorEmCentavos,
    p_full_name: nome,
    p_cpf: cpf,
    p_pix_key: pix,
    p_whatsapp: whatsapp,
  });

  if (error) {
    return {
      success: false,
      message: error.message.includes("Saldo insuficiente")
        ? "Seu saldo disponível é insuficiente para esse saque."
        : error.message,
    };
  }

  revalidatePath("/dashboard/financeiro");

  return {
    success: true,
    message: "Solicitação enviada! Seu saque está pendente de análise.",
  };
}
