
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function PlanoBadge({
  userId,
}: {
  userId: string;
}) {
  const supabase = await createClient();

  const { data: assinatura, error } = await supabase
    .from("user_subscriptions")
    .select("plan_id, status, expires_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Erro ao consultar plano:", error.message);
  }

  const pro =
    assinatura?.plan_id === "pro" &&
    assinatura.status === "active" &&
    (!assinatura.expires_at ||
      new Date(assinatura.expires_at).getTime() > Date.now());

  return (
    <Link
      href="/dashboard/assinatura"
      className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2.5 transition hover:brightness-125 ${
        pro
          ? "border-violet-400/30 bg-violet-500/15 text-violet-200"
          : "border-white/15 bg-white/[0.05] text-white/70"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          pro ? "bg-violet-300" : "bg-white/40"
        }`}
      />
      <span className="text-xs font-semibold">
        Seu plano: {pro ? "PRO" : "FREE"}
      </span>
    </Link>
  );
}
