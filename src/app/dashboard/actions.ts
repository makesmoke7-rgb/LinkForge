"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { MIN_PIX_CENTS, MAX_PIX_CENTS, reaisToCents } from "@/lib/money";

type LinkItem = {
  id: string;
  title: string;
  url: string;
};

type BlockType =
  | "heading"
  | "text"
  | "image"
  | "button"
  | "video"
  | "links"
  | "divider"
  | "spacer";

type PageBlock = {
  id: string;
  type: BlockType;
  content?: string;
  title?: string;
  url?: string;
  image_url?: string;
  alignment?: "left" | "center" | "right";
  size?: "small" | "medium" | "large";
  button_style?: "rounded" | "square" | "pill";
  background_color?: string;
  text_color?: string;
  links?: LinkItem[];
};

function validarWhatsApp(valor: unknown): string | null {
  if (typeof valor !== "string") return null;

  let numero = valor.replace(/\D/g, "");

  if (numero.length === 10 || numero.length === 11) {
    numero = "55" + numero;
  }

  if (!/^55[1-9][0-9]9?[0-9]{8}$/.test(numero)) {
    return null;
  }

  return numero;
}

function validarLinks(valor: unknown): LinkItem[] {
  if (!Array.isArray(valor)) {
    throw new Error("Lista de links inválida.");
  }

  if (valor.length > 30) {
    throw new Error("Você pode adicionar no máximo 30 links.");
  }

  return valor.map((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.title !== "string" ||
      typeof item.url !== "string"
    ) {
      throw new Error("Um dos links está inválido.");
    }

    const title = item.title.trim();
    const urlText = item.url.trim();

    if (!title || !urlText) {
      throw new Error("Preencha o nome e o endereço de todos os links.");
    }

    let url: URL;

    try {
      url = new URL(urlText);
    } catch {
      throw new Error(`Endereço inválido: ${urlText}`);
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Use apenas endereços HTTP ou HTTPS.");
    }

    return {
      id:
        typeof item.id === "string" && item.id.trim()
          ? item.id
          : randomUUID(),
      title: title.slice(0, 80),
      url: url.toString(),
    };
  });
}

function lerLinks(formData: FormData): LinkItem[] {
  const recebido = formData.get("links");

  if (typeof recebido !== "string" || !recebido.trim()) {
    return [];
  }

  let json: unknown;

  try {
    json = JSON.parse(recebido);
  } catch {
    throw new Error("Não foi possível ler a lista de links.");
  }

  return validarLinks(json);
}

function validarUrlOpcional(
  valor: unknown,
  campo: string
): string | undefined {
  if (typeof valor !== "string" || !valor.trim()) return undefined;

  const texto = valor.trim();
  let url: URL;

  try {
    url = new URL(texto);
  } catch {
    throw new Error(`Endereço inválido no campo ${campo}.`);
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error(`Use apenas HTTP ou HTTPS no campo ${campo}.`);
  }

  return url.toString();
}

function validarBlocos(valor: unknown): PageBlock[] {
  if (!Array.isArray(valor)) {
    throw new Error("Lista de blocos inválida.");
  }

  if (valor.length > 50) {
    throw new Error("Você pode adicionar no máximo 50 blocos.");
  }

  const tiposPermitidos: BlockType[] = [
    "heading",
    "text",
    "image",
    "button",
    "video",
    "links",
    "divider",
    "spacer",
  ];

  return valor.map((item) => {
    if (!item || typeof item !== "object") {
      throw new Error("Um dos blocos está inválido.");
    }

    const bloco = item as Record<string, unknown>;

    if (
      typeof bloco.type !== "string" ||
      !tiposPermitidos.includes(bloco.type as BlockType)
    ) {
      throw new Error("Tipo de bloco não permitido.");
    }

    const alinhamento =
      bloco.alignment === "left" ||
      bloco.alignment === "center" ||
      bloco.alignment === "right"
        ? bloco.alignment
        : "center";

    const tamanho =
      bloco.size === "small" ||
      bloco.size === "medium" ||
      bloco.size === "large"
        ? bloco.size
        : "medium";

    const estiloBotao =
      bloco.button_style === "rounded" ||
      bloco.button_style === "square" ||
      bloco.button_style === "pill"
        ? bloco.button_style
        : "rounded";

    const backgroundColor =
      typeof bloco.background_color === "string" &&
      /^#[0-9a-fA-F]{6}$/.test(bloco.background_color)
        ? bloco.background_color
        : undefined;

    const textColor =
      typeof bloco.text_color === "string" &&
      /^#[0-9a-fA-F]{6}$/.test(bloco.text_color)
        ? bloco.text_color
        : undefined;

    const resultado: PageBlock = {
      id:
        typeof bloco.id === "string" && bloco.id.trim()
          ? bloco.id
          : randomUUID(),
      type: bloco.type as BlockType,
      alignment: alinhamento,
      size: tamanho,
      button_style: estiloBotao,
    };

    if (typeof bloco.content === "string") {
      resultado.content = bloco.content.slice(0, 5000);
    }

    if (typeof bloco.title === "string") {
      resultado.title = bloco.title.slice(0, 150);
    }

    const url = validarUrlOpcional(bloco.url, "URL");
    const imageUrl = validarUrlOpcional(bloco.image_url, "imagem");

    if (url) resultado.url = url;
    if (imageUrl) resultado.image_url = imageUrl;
    if (backgroundColor) resultado.background_color = backgroundColor;
    if (textColor) resultado.text_color = textColor;

    if (bloco.type === "links") {
      resultado.links = validarLinks(bloco.links ?? []);
    }

    return resultado;
  });
}

async function registrarAtividade(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  pageId: string | null,
  pageTitle: string,
  action: "created" | "edited" | "published" | "unpublished" | "deleted"
) {
  const { error } = await supabase.from("page_activity").insert({
    user_id: userId,
    page_id: pageId,
    page_title: pageTitle,
    action,
  });

  if (error) {
    console.error("Erro ao registrar atividade:", error.message);
  }
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function criarPagina(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: assinatura, error: assinaturaError } = await supabase
    .from("user_subscriptions")
    .select("plan_id, status, expires_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (assinaturaError) {
    console.error("Erro ao verificar assinatura:", assinaturaError.message);
    redirect("/dashboard/criar?erro=assinatura");
  }

  const assinaturaValida =
    assinatura?.status === "active" &&
    (!assinatura.expires_at ||
      new Date(assinatura.expires_at).getTime() > Date.now());

  const planoId = assinaturaValida ? assinatura.plan_id : "free";
  const planoPro = planoId === "pro";

  const { data: plano, error: planoError } = await supabase
    .from("plans")
    .select("page_limit")
    .eq("id", planoId)
    .maybeSingle();

  if (planoError || !plano) {
    console.error(
      "Erro ao carregar plano:",
      planoError?.message || "Plano não encontrado"
    );
    redirect("/dashboard/criar?erro=plano");
  }

  const { count, error: contagemError } = await supabase
    .from("pages")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (contagemError || count === null) {
    console.error(
      "Erro ao contar páginas:",
      contagemError?.message || "Contagem nula"
    );
    redirect("/dashboard/criar?erro=contagem");
  }

  if (count >= plano.page_limit) {
    redirect("/dashboard/criar?erro=limite");
  }

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const buttonUrlInformado = String(formData.get("button_url") || "").trim();
  const imageUrl = String(formData.get("image_url") || "").trim();
  const priceValue = String(formData.get("price") || "").trim();
  const sellerWhatsappValue = String(
    formData.get("seller_whatsapp") || ""
  ).trim();

  const templateValue = String(formData.get("template") || "product");

  const templatesPermitidos = [
    "product",
    "services",
    "portfolio",
    "links",
  ];

  const template = templatesPermitidos.includes(templateValue)
    ? templateValue
    : "product";

  if (!planoPro && ["services", "links"].includes(template)) {
    redirect("/dashboard/criar?erro=template");
  }

  // Produto vende somente pelo checkout Pix do site: link externo de compra
  // nao existe mais, mesmo que alguem force o campo na requisicao.
  const buttonUrl = template === "product" ? "" : buttonUrlInformado;

  const links = template === "links" ? lerLinks(formData) : [];

  if (!title) {
    redirect("/dashboard/criar?erro=campos");
  }

  if (template === "product") {
    if (!(Number(priceValue) > 0)) {
      redirect("/dashboard/criar?erro=preco");
    }

    if (!validarWhatsApp(sellerWhatsappValue)) {
      redirect("/dashboard/criar?erro=whatsapp");
    }
  } else if (template === "links") {
    if (links.length === 0) {
      redirect("/dashboard/criar?erro=links");
    }
  } else if (!buttonUrl) {
    redirect("/dashboard/criar?erro=campos");
  }

  let url: URL | null = null;

  if (buttonUrl) {
    try {
      url = new URL(buttonUrl);
    } catch {
      redirect("/dashboard/criar?erro=link");
    }

    if (!url || !["http:", "https:"].includes(url.protocol)) {
      redirect("/dashboard/criar?erro=link");
    }
  }

  if (imageUrl) {
    try {
      const parsedImage = new URL(imageUrl);
      if (!["http:", "https:"].includes(parsedImage.protocol)) {
        redirect("/dashboard/criar?erro=link");
      }
    } catch {
      redirect("/dashboard/criar?erro=link");
    }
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
    button_url:
      template === "links"
        ? links[0]?.url || null
        : url?.toString() || null,
    template,
    published: true,
    blocks: [],
  };

  if (template === "product") {
    pageData.seller_whatsapp = validarWhatsApp(sellerWhatsappValue);
  }

  if (template === "links") {
    pageData.links = links;
  }

  if (description) pageData.description = description;
  if (imageUrl) pageData.image_url = imageUrl;

  if (priceValue) {
    const price = Number(priceValue);
    const cents = reaisToCents(price);

    if (
      cents === null ||
      price < 0 ||
      (template === "product" &&
        price > 0 &&
        (cents < MIN_PIX_CENTS || cents > MAX_PIX_CENTS))
    ) {
      redirect("/dashboard/criar?erro=preco");
    }

    pageData.price = price;
  }

  const { data: novaPagina, error } = await supabase
    .from("pages")
    .insert(pageData)
    .select("id")
    .single();

  if (error || !novaPagina) {
    console.error(
      "Erro ao criar página:",
      error?.message || "Erro ao criar página"
    );
    redirect("/dashboard/criar?erro=salvar");
  }

  await registrarAtividade(
    supabase,
    user.id,
    novaPagina.id,
    title,
    "created"
  );

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function excluirPagina(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const id = String(formData.get("id") || "").trim();
  if (!id) return;

  const { data: pagina, error: buscaError } = await supabase
    .from("pages")
    .select("id, title")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (buscaError || !pagina) {
    throw new Error("Não foi possível localizar a página.");
  }

  const { data: excluida, error: exclusaoError } = await supabase
    .from("pages")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (exclusaoError) {
    throw new Error("Erro ao excluir página: " + exclusaoError.message);
  }

  if (!excluida) {
    throw new Error("A página não foi excluída do banco de dados.");
  }

  await registrarAtividade(
    supabase,
    user.id,
    null,
    pagina.title,
    "deleted"
  );

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function alternarPublicacao(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const id = String(formData.get("id") || "");
  if (!id) return;

  const { data: pagina, error: buscaError } = await supabase
    .from("pages")
    .select("published, title")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (buscaError || !pagina) {
    throw new Error("Não foi possível localizar a página.");
  }

  const novoStatus = !pagina.published;

  const { error } = await supabase
    .from("pages")
    .update({ published: novoStatus })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw new Error("Não foi possível atualizar a publicação.");
  }

  await registrarAtividade(
    supabase,
    user.id,
    id,
    pagina.title,
    novoStatus ? "published" : "unpublished"
  );

  revalidatePath("/dashboard");
}

export async function atualizarPagina(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const id = String(formData.get("id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const buttonUrlInformado = String(formData.get("button_url") || "").trim();
  const imageUrl = String(formData.get("image_url") || "").trim();
  const priceValue = String(formData.get("price") || "").trim();

  const sellerWhatsappValue = String(
    formData.get("seller_whatsapp") || ""
  ).trim();

  const backgroundColor = String(formData.get("background_color") || "");
  const primaryColor = String(formData.get("primary_color") || "");
  const buttonStyle = String(formData.get("button_style") || "");

  if (!id || !title) {
    throw new Error("Preencha o nome da página.");
  }

  const { data: paginaAtual, error: paginaAtualError } = await supabase
    .from("pages")
    .select("template")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (paginaAtualError || !paginaAtual) {
    throw new Error("Não foi possível localizar esta página.");
  }

  const template = paginaAtual.template;

  // Produto vende somente pelo checkout Pix do site: o link externo e sempre
  // descartado ao salvar.
  const buttonUrl = template === "product" ? "" : buttonUrlInformado;

  if (template === "product" && !(Number(priceValue) > 0)) {
    throw new Error(
      "Informe o preço do produto, entre R$ 5,00 e R$ 10.000,00."
    );
  }

  if (template === "product" && !validarWhatsApp(sellerWhatsappValue)) {
    throw new Error("Informe um WhatsApp válido com DDD.");
  }

  if (template === "links") {
    const links = lerLinks(formData);

    if (links.length === 0) {
      throw new Error("Adicione pelo menos um link à sua página.");
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(backgroundColor) ||
        !/^#[0-9a-fA-F]{6}$/.test(primaryColor)) {
      throw new Error("Cor inválida.");
    }

    if (!["rounded", "square", "pill"].includes(buttonStyle)) {
      throw new Error("Formato de botão inválido.");
    }

    const dadosLinks: Record<string, unknown> = {
      title,
      description: description || null,
      links,
      button_url: links[0].url,
      image_url: imageUrl || null,
      background_color: backgroundColor,
      primary_color: primaryColor,
      button_style: buttonStyle,
    };

    const blocosLinks = formData.get("blocks");

    if (typeof blocosLinks === "string") {
      try {
        dadosLinks.blocks = validarBlocos(JSON.parse(blocosLinks));
      } catch {
        throw new Error("Não foi possível ler os blocos da página.");
      }
    }

    const { data, error } = await supabase
      .from("pages")
      .update(dadosLinks)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id, slug")
      .maybeSingle();

    if (error) throw new Error("Erro ao salvar: " + error.message);
    if (!data) throw new Error("Nenhuma página foi atualizada.");

    await registrarAtividade(supabase, user.id, id, title, "edited");

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/editar/" + id);
    revalidatePath("/p/" + data.slug);
    redirect("/dashboard");
  }

  if (template !== "product" && !buttonUrl) {
    throw new Error("Informe o link de contato.");
  }

  if (
    !/^#[0-9a-fA-F]{6}$/.test(backgroundColor) ||
    !/^#[0-9a-fA-F]{6}$/.test(primaryColor)
  ) {
    throw new Error("Cor inválida.");
  }

  if (!["rounded", "square", "pill"].includes(buttonStyle)) {
    throw new Error("Formato de botão inválido.");
  }

  if (buttonUrl) {
    let url: URL;

    try {
      url = new URL(buttonUrl);
    } catch {
      throw new Error("Informe um link válido.");
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Informe um link válido.");
    }
  }

  if (imageUrl) {
    validarUrlOpcional(imageUrl, "imagem");
  }

  const dados: Record<string, unknown> = {
    title,
    description: description || null,
    button_url: buttonUrl || null,
    image_url: imageUrl || null,
    price: null,
    background_color: backgroundColor,
    primary_color: primaryColor,
    button_style: buttonStyle,
  };

  if (template === "product") {
    dados.seller_whatsapp = validarWhatsApp(sellerWhatsappValue);
  }

  const blocosRecebidos = formData.get("blocks");

  if (typeof blocosRecebidos === "string") {
    let blocosJson: unknown;

    try {
      blocosJson = JSON.parse(blocosRecebidos);
    } catch {
      throw new Error("Não foi possível ler os blocos da página.");
    }

    dados.blocks = validarBlocos(blocosJson);
  }

  if (priceValue) {
    const price = Number(priceValue);
    const cents = reaisToCents(price);

    if (
      cents === null ||
      price < 0 ||
      (template === "product" &&
        price > 0 &&
        (cents < MIN_PIX_CENTS || cents > MAX_PIX_CENTS))
    ) {
      throw new Error(
        "Para produtos com pagamento Pix, o preço deve estar entre R$ 5,00 e R$ 10.000,00."
      );
    }

    dados.price = price;
  }

  const { data, error } = await supabase
    .from("pages")
    .update(dados)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, slug")
    .maybeSingle();

  if (error) {
    throw new Error("Erro ao salvar: " + error.message);
  }

  if (!data) {
    throw new Error("Nenhuma página foi atualizada.");
  }

  await registrarAtividade(
    supabase,
    user.id,
    id,
    title,
    "edited"
  );

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/editar/" + id);
  revalidatePath("/p/" + data.slug);

  redirect("/dashboard");
}
