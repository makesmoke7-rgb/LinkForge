
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function criarPagina(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const buttonUrl = String(formData.get("button_url") || "").trim();
  const imageUrl = String(formData.get("image_url") || "").trim();
  const priceValue = String(formData.get("price") || "").trim();

  if (!title || !buttonUrl) {
    redirect("/dashboard/criar?erro=campos");
  }

  try {
    const url = new URL(buttonUrl);
    if (!["http:", "https:"].includes(url.protocol)) {
      redirect("/dashboard/criar?erro=link");
    }
  } catch {
    redirect("/dashboard/criar?erro=link");
  }

  const slugBase = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 45) || "pagina";

  const slug = `${slugBase}-${randomUUID().slice(0, 8)}`;

  const pageData: Record<string, unknown> = {
    user_id: user.id,
    title,
    slug,
    button_url: buttonUrl,
  };

  if (description) pageData.description = description;
  if (imageUrl) pageData.image_url = imageUrl;

  if (priceValue) {
    const price = Number(priceValue);

    if (!Number.isFinite(price) || price < 0) {
      redirect("/dashboard/criar?erro=preco");
    }

    pageData.price = price;
  }

  const { error } = await supabase
    .from("pages")
    .insert(pageData);

  if (error) {
    redirect(
      `/dashboard/criar?erro=salvar&detalhe=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
