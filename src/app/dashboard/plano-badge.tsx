
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function PlanoBadge() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: assinatura } = await supabase
    .from("user_subscriptions")
    .select("plan_id, status, expires_at")
    .eq("user_id", user.id)
    .maybeSingle();

  const dentroDaValidade =
    !assinatura?.expires_at ||
    new Date(assinatura.expires_at).getTime() > Date.now();

  const pro =
    assinatura?.plan_id === "pro" &&
    assinatura.status === "active" &&
    dentroDaValidade;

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
