import { createAdminClient } from "@/lib/supabase/admin";

type AdminClient = ReturnType<typeof createAdminClient>;

export type SellerFee = {
  planId: string;
  feePercentage: number;
};

// Mesma regra do limite de páginas: só vale o plano se a assinatura estiver ativa.
// Caso contrário, o vendedor está no plano free.
export async function getSellerFee(
  sellerId: string,
  admin: AdminClient = createAdminClient(),
): Promise<SellerFee> {
  const { data: assinatura, error: assinaturaError } = await admin
    .from("user_subscriptions")
    .select("plan_id, status")
    .eq("user_id", sellerId)
    .maybeSingle();

  if (assinaturaError) {
    // Diagnóstico temporário: inclui a mensagem do Supabase.
    throw new Error(
      `Não foi possível verificar o plano do vendedor (${assinaturaError.message}).`,
    );
  }

  const planId =
    assinatura?.status === "active" && assinatura.plan_id ? assinatura.plan_id : "free";

  const { data: taxas, error: taxasError } = await admin
    .from("platform_fee_settings")
    .select("plan_id, fee_percentage")
    .in("plan_id", planId === "free" ? ["free"] : [planId, "free"]);

  if (taxasError || !taxas) {
    throw new Error(
      `Não foi possível carregar a taxa da plataforma (${taxasError?.message ?? "sem dados"}).`,
    );
  }

  // Se o plano não tiver taxa cadastrada, usa a do free (nunca assume 0%).
  const linha =
    taxas.find((t) => t.plan_id === planId) ?? taxas.find((t) => t.plan_id === "free");

  if (!linha) {
    throw new Error("Taxa da plataforma não configurada.");
  }

  const feePercentage = Number(linha.fee_percentage);

  if (!Number.isFinite(feePercentage) || feePercentage < 0 || feePercentage > 100) {
    throw new Error("Taxa da plataforma inválida.");
  }

  return {
    planId: taxas.some((t) => t.plan_id === planId) ? planId : "free",
    feePercentage,
  };
}
