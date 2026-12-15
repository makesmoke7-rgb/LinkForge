"use server";

import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  calculateOrderAmounts,
  centsToReais,
  reaisToCents,
  type OrderAmounts,
} from "@/lib/money";
import { getSellerFee, type SellerFee } from "@/lib/fees";
import { getPaymentProvider } from "@/lib/payments/cashinpay";
import { assertTransition, statusTimestamps } from "@/lib/orders/status";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KEY_RE = /^[A-Za-z0-9-]{16,64}$/;
const SLUG_RE = /^[a-z0-9-]{1,80}$/;

// Confere os dígitos verificadores do CPF (11 dígitos, não todos iguais).
function cpfValido(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf)) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  const digito = (base: string, pesoInicial: number) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) {
      soma += Number(base[i]) * (pesoInicial - i);
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return (
    digito(cpf.slice(0, 9), 10) === Number(cpf[9]) &&
    digito(cpf.slice(0, 10), 11) === Number(cpf[10])
  );
}

// DIAGNÓSTICO TEMPORÁRIO: o motivo vai no endereço (&d=...). Remover depois dos testes.
function voltar(slug: string, erro: string, detalhe?: string): never {
  const extra = detalhe
    ? `&d=${encodeURIComponent(detalhe.slice(0, 160))}`
    : "";
  redirect(`/checkout/${slug}?erro=${erro}${extra}`);
}

type Admin = ReturnType<typeof createAdminClient>;

async function registrarEvento(
  admin: Admin,
  orderId: string,
  eventType: string,
  toStatus: string | null,
  details: Record<string, unknown> = {},
) {
  const { error } = await admin.from("order_events").insert({
    order_id: orderId,
    event_type: eventType,
    to_status: toStatus,
    actor: "buyer",
    details,
  });
  if (error) console.error("Erro ao registrar evento do pedido:", error.message);
}

async function cancelarPedido(admin: Admin, orderId: string, motivo: string) {
  assertTransition("pending", "cancelled");
  const { error } = await admin
    .from("orders")
    .update({ status: "cancelled", ...statusTimestamps("cancelled") })
    .eq("id", orderId)
    .eq("status", "pending");
  if (error) {
    console.error("Erro ao cancelar pedido:", error.message);
    return;
  }
  await registrarEvento(admin, orderId, "cancelled", "cancelled", { motivo });
}

// Cria o pedido (pendente) de uma página de produto e inicia a cobrança.
// O preço, a taxa e o vendedor vêm SEMPRE do banco; nada disso é aceito do navegador.
// Enquanto o provedor estiver desativado, nenhum pedido é gravado.
export async function criarPedido(formData: FormData) {
  const slug = String(formData.get("slug") || "").trim();
  if (!SLUG_RE.test(slug)) notFound();

  const name = String(formData.get("buyer_name") || "").trim().slice(0, 120);
  const email = String(formData.get("buyer_email") || "").trim().toLowerCase();
  const phone = String(formData.get("buyer_phone") || "").replace(/\D/g, "");
  const document = String(formData.get("buyer_document") || "").replace(/\D/g, "");
  const key = String(formData.get("idempotency_key") || "").trim();

  if (name.length < 2) voltar(slug, "nome");
  if (email.length > 254 || !EMAIL_RE.test(email)) voltar(slug, "email");
  if (phone.length < 10 || phone.length > 13) voltar(slug, "telefone");
  if (!cpfValido(document)) voltar(slug, "cpf");
  if (!KEY_RE.test(key)) voltar(slug, "requisicao");

  const provider = getPaymentProvider();
  if (!provider.enabled) voltar(slug, "indisponivel");

  const supabase = await createClient();
  const { data: pagina } = await supabase
    .from("pages")
    .select("id, user_id, title, price, template, published")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (!pagina) notFound();
  if (pagina.template !== "product") voltar(slug, "produto");

  const grossCents = reaisToCents(pagina.price);
  if (!grossCents || grossCents <= 0) voltar(slug, "preco");

  let fee: SellerFee;
  let amounts: OrderAmounts;

  try {
    fee = await getSellerFee(pagina.user_id);
    amounts = calculateOrderAmounts({ grossCents, feePercentage: fee.feePercentage });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "desconhecido";
    console.error("Erro ao calcular pedido:", msg);
    voltar(slug, "erro", `calculo: ${msg}`);
  }

  const admin = createAdminClient();

  // Idempotência: repetir o envio do formulário reaproveita o mesmo pedido.
  let orderId: string | null = null;

  const buscarPorChave = async () => {
    const { data } = await admin
      .from("orders")
      .select("id, page_id, status")
      .eq("idempotency_key", key)
      .maybeSingle();
    return data;
  };

  const existente = await buscarPorChave();

  if (existente) {
    if (existente.page_id !== pagina.id || existente.status !== "pending") {
      voltar(slug, "requisicao");
    }
    orderId = existente.id;
  } else {
    const { data: novo, error } = await admin
      .from("orders")
      .insert({
        seller_id: pagina.user_id,
        page_id: pagina.id,
        amount: centsToReais(amounts.grossCents),
        platform_fee: centsToReais(amounts.platformFeeCents),
        provider_fee: centsToReais(amounts.providerFeeCents),
        seller_amount: centsToReais(amounts.sellerCents),
        fee_percentage: amounts.feePercentage,
        currency: "BRL",
        payment_provider: provider.name,
        status: "pending",
        product_title: String(pagina.title).slice(0, 200),
        product_price: centsToReais(amounts.grossCents),
        buyer_name: name,
        buyer_email: email,
        buyer_phone: phone || null,
        idempotency_key: key,
      })
      .select("id")
      .single();

    if (error || !novo) {
      // 23505 = chave duplicada (duas requisições simultâneas): reaproveita a existente.
      if (error?.code === "23505") {
        const outra = await buscarPorChave();
        if (outra && outra.page_id === pagina.id && outra.status === "pending") {
          orderId = outra.id;
        }
      }
      if (!orderId) {
        const msg = error?.message ?? "sem retorno";
        console.error("Erro ao criar pedido:", msg);
        voltar(slug, "erro", `pedido: ${msg}`);
      }
    } else {
      orderId = novo.id;
      await registrarEvento(admin, novo.id, "created", "pending", {
        plano: fee.planId,
        fee_percentage: amounts.feePercentage,
      });
    }
  }

  if (!orderId) voltar(slug, "erro");

  let charge;

  try {
    charge = await provider.createCharge({
      orderId,
      amountCents: amounts.grossCents,
      currency: "BRL",
      description: String(pagina.title).slice(0, 120),
      buyer: { name, email, phone: phone || undefined, document },
      idempotencyKey: key,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "desconhecido";
    console.error("Falha ao criar cobrança:", msg);
    await cancelarPedido(admin, orderId, "falha_ao_criar_cobranca");
    voltar(slug, "cobranca", msg);
  }

  const { error: vinculoError } = await admin
    .from("orders")
    .update({ provider_payment_id: charge.providerPaymentId })
    .eq("id", orderId)
    .eq("status", "pending");

  if (vinculoError) {
    console.error("Erro ao vincular pagamento ao pedido:", vinculoError.message);
    voltar(slug, "erro", `vinculo: ${vinculoError.message}`);
  }

  await registrarEvento(admin, orderId, "charge_created", "pending", {
    provider: provider.name,
  });

  // Só segue para endereço externo se for HTTPS.
  if (charge.paymentUrl && /^https:\/\//i.test(charge.paymentUrl)) {
    redirect(charge.paymentUrl);
  }

  redirect(`/checkout/${slug}/pedido/${orderId}`);
}
