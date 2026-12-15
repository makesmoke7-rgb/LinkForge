
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function verificarAdministrador() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase.rpc(
    "is_current_user_admin"
  );

  if (error || data !== true) {
    redirect("/dashboard");
  }

  return supabase;
}

export async function atualizarSaque(formData: FormData) {
  const supabase = await verificarAdministrador();

  const id = String(formData.get("withdrawal_id") || "").trim();
  const status = String(formData.get("status") || "").trim();
  const observacao = String(formData.get("admin_note") || "").trim();
  const referencia = String(
    formData.get("provider_reference") || ""
  ).trim();

  const uuidValido =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const statusPermitidos = [
    "approved",
    "processing",
    "paid",
    "rejected",
    "failed",
  ];

  if (!uuidValido.test(id) || !statusPermitidos.includes(status)) {
    redirect("/admin?erro=dados-invalidos");
  }

  if (observacao.length > 1000 || referencia.length > 255) {
    redirect("/admin?erro=limite-texto");
  }

  const { error } = await supabase.rpc("admin_update_withdrawal", {
    p_withdrawal_id: id,
    p_new_status: status,
    p_admin_note: observacao || null,
    p_provider_reference: referencia || null,
  });

  if (error) {
    redirect("/admin?erro=nao-foi-possivel-atualizar");
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard/financeiro");

  redirect("/admin?sucesso=saque-atualizado");
}

export async function adicionarAdministrador(formData: FormData) {
  const supabase = await verificarAdministrador();

  const uid = String(formData.get("user_id") || "").trim();

  const uuidValido =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidValido.test(uid)) {
    redirect("/admin?erro=uid-invalido");
  }

  const { error } = await supabase.rpc("add_admin", {
    p_user_id: uid,
  });

  if (error) {
    redirect("/admin?erro=nao-foi-possivel-adicionar");
  }

  revalidatePath("/admin");

  redirect("/admin?sucesso=admin-adicionado");
}

export async function removerAdministrador(formData: FormData) {
  const supabase = await verificarAdministrador();

  const uid = String(formData.get("user_id") || "").trim();

  const uuidValido =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidValido.test(uid)) {
    redirect("/admin?erro=uid-invalido");
  }

  const { error } = await supabase.rpc("remove_admin", {
    p_user_id: uid,
  });

  if (error) {
    redirect("/admin?erro=nao-foi-possivel-remover");
  }

  revalidatePath("/admin");

  redirect("/admin?sucesso=admin-removido");
}
