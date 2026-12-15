
import { createAdminClient } from "@/lib/supabase/admin";

type AdminClient = ReturnType<typeof createAdminClient>;

export type SellerFee = {
  planId: string;
  feePercentage: number;
};

export async function getSellerFee(
  sellerId: string,
  admin: AdminClient = createAdminClient(),
): Promise<SellerFee> {
  const { data: assinatura, error: assinaturaError } = await admin
    .from("user_subscriptions")
    .select("plan_id, status, expires_at")
    .eq("user_id", sellerId)
    .maybeSingle();

  if (assinaturaError) {
    throw new Error(
      `Não foi possível verificar o plano do vendedor (${assinaturaError.message}).`,
    );
  }

  const assinaturaValida =
    assinatura?.status === "active" &&
    (!assinatura.expires_at ||
      new Date(assinatura.expires_at).getTime() > Date.now());

  const planId =
    assinaturaValida && assinatura?.plan_id
      ? assinatura.plan_id
      : "free";

  const { data: taxas, error: taxasError } = await admin
    .from("platform_fee_settings")
    .select("plan_id, fee_percentage")
    .in("plan_id", planId === "free" ? ["free"] : [planId, "free"]);

  if (taxasError || !taxas) {
    throw new Error(
      `Não foi possível carregar a taxa da plataforma (${taxasError?.message ?? "sem dados"}).`,
    );
  }

  const linha =
    taxas.find((t) => t.plan_id === planId) ??
    taxas.find((t) => t.plan_id === "free");

  if (!linha) {
    throw new Error("Taxa da plataforma não configurada.");
  }

  const feePercentage = Number(linha.fee_percentage);

  if (
    !Number.isFinite(feePercentage) ||
    feePercentage < 0 ||
    feePercentage > 100
  ) {
    throw new Error("Taxa da plataforma inválida.");
  }

  return {
    planId: taxas.some((t) => t.plan_id === planId)
      ? planId
      : "free",
    feePercentage,
  };
}
