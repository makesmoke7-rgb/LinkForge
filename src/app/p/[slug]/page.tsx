import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reaisToCents } from "@/lib/money";
import { getPaymentProvider } from "@/lib/payments/cashinpay";

type LinkItem = {
  title: string;
  url: string;
};

type PageBlock = {
  id: string;
  type: string;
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

function validarCor(cor: string | undefined, padrao: string) {
  return cor && /^#[0-9a-fA-F]{6}$/.test(cor) ? cor : padrao;
}

function validarUrl(valor?: string) {
  if (!valor) return null;

  try {
    const url = new URL(valor);
    return ["http:", "https:"].includes(url.protocol)
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function estiloBotao(estilo?: string) {
  if (estilo === "square") return "10px";
  if (estilo === "pill") return "999px";
  return "18px";
}

function alinhar(alignment?: string) {
  if (alignment === "left") return "text-left";
  if (alignment === "right") return "text-right";
  return "text-center";
}

function renderBloco(bloco: PageBlock, primaryColor: string) {
  const textColor = validarCor(bloco.text_color, "#ffffff");
  const background = validarCor(bloco.background_color, "transparent");
  const alignment = alinhar(bloco.alignment);

  const tamanhoTexto =
    bloco.size === "small"
      ? "text-sm"
      : bloco.size === "large"
        ? "text-4xl sm:text-5xl"
        : "text-2xl sm:text-3xl";

  const url = validarUrl(bloco.url);
  const imageUrl = validarUrl(bloco.image_url);

  switch (bloco.type) {
    case "heading":
      return (
        <h2
          key={bloco.id}
          className={`w-full font-black leading-tight tracking-tight ${alignment} ${tamanhoTexto}`}
          style={{ color: textColor, backgroundColor: background }}
        >
          {bloco.content}
        </h2>
      );

    case "text":
      return (
        <p
          key={bloco.id}
          className={`w-full whitespace-pre-wrap leading-8 ${alignment} ${
            bloco.size === "small"
              ? "text-sm"
              : bloco.size === "large"
                ? "text-xl"
                : "text-base"
          }`}
          style={{ color: textColor, backgroundColor: background }}
        >
          {bloco.content}
        </p>
      );

    case "image":
      return imageUrl ? (
        <div
          key={bloco.id}
          className="w-full overflow-hidden rounded-3xl border border-white/10"
          style={{ backgroundColor: background }}
        >
          <img
            src={imageUrl}
            alt={bloco.title || "Imagem"}
            loading="lazy"
            className="max-h-[750px] w-full object-cover"
          />
        </div>
      ) : null;

    case "button":
      return url ? (
        <div
          key={bloco.id}
          className={`flex w-full ${alignment === "text-left" ? "justify-start" : alignment === "text-right" ? "justify-end" : "justify-center"}`}
        >
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-14 items-center justify-center gap-3 px-8 py-4 text-sm font-bold text-white shadow-xl transition hover:-translate-y-1 hover:brightness-110"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}bb)`,
              borderRadius: estiloBotao(bloco.button_style),
              boxShadow: `0 12px 35px ${primaryColor}30`,
            }}
          >
            {bloco.title || "Acessar agora"} ↗
          </a>
        </div>
      ) : null;

    case "video": {
      const videoUrl = validarUrl(bloco.url);
      if (!videoUrl) return null;

      let embedUrl: string | null = null;

      try {
        const parsed = new URL(videoUrl);

        if (
          parsed.hostname === "www.youtube.com" ||
          parsed.hostname === "youtube.com"
        ) {
          const videoId = parsed.searchParams.get("v");
          if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
          }
        } else if (parsed.hostname === "youtu.be") {
          const videoId = parsed.pathname.slice(1);
          if (/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
          }
        } else if (
          parsed.hostname === "www.youtube-nocookie.com" &&
          parsed.pathname.startsWith("/embed/")
        ) {
          const videoId = parsed.pathname.split("/")[2];
          if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
          }
        } else if (
          parsed.hostname === "www.youtube.com" &&
          parsed.pathname.startsWith("/embed/")
        ) {
          const videoId = parsed.pathname.split("/")[2];
          if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
          }
        } else if (
          parsed.hostname === "player.vimeo.com" &&
          parsed.pathname.startsWith("/video/")
        ) {
          const videoId = parsed.pathname.split("/")[2];
          if (/^\d+$/.test(videoId || "")) {
            embedUrl = `https://player.vimeo.com/video/${videoId}`;
          }
        }
      } catch {
        return null;
      }

      return embedUrl ? (
        <div
          key={bloco.id}
          className="w-full overflow-hidden rounded-3xl border border-white/10 bg-black"
          style={{ backgroundColor: background }}
        >
          <div className="aspect-video w-full">
            <iframe
              src={embedUrl}
              title={bloco.title || "Vídeo"}
              className="h-full w-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      ) : (
        <a
          key={bloco.id}
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-2xl border border-white/10 p-5 text-center font-bold"
          style={{ color: primaryColor }}
        >
          Assistir vídeo ↗
        </a>
      );
    }

    case "links":
      return (
        <div key={bloco.id} className="flex w-full flex-col gap-3">
          {(bloco.links || []).map((link, index) => {
            const linkUrl = validarUrl(link.url);
            if (!linkUrl || !link.title?.trim()) return null;

            return (
              <a
                key={`${bloco.id}-${index}`}
                href={linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center justify-center rounded-2xl px-6 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}bb)`,
                  borderRadius: estiloBotao(bloco.button_style),
                }}
              >
                {link.title} ↗
              </a>
            );
          })}
        </div>
      );

    case "divider":
      return (
        <div key={bloco.id} className="w-full py-3">
          <div
            className="h-px w-full"
            style={{ backgroundColor: bloco.background_color || `${primaryColor}55` }}
          />
        </div>
      );

    case "spacer":
      return (
        <div
          key={bloco.id}
          className="w-full"
          style={{
            height:
              bloco.size === "small"
                ? "24px"
                : bloco.size === "large"
                  ? "100px"
                  : "56px",
          }}
        />
      );

    default:
      return null;
  }
}

// Título, descrição e imagem usados na prévia do link (WhatsApp, Instagram etc.).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: pagina } = await supabase
    .from("pages")
    .select("title, description, image_url, published")
    .eq("slug", slug)
    .maybeSingle();

  if (!pagina || pagina.published !== true) {
    return { title: "Página não encontrada" };
  }

  const titulo = String(pagina.title || "").slice(0, 70) || "LINKFORGE";

  const descricaoBruta = String(pagina.description || "")
    .replace(/\s+/g, " ")
    .trim();

  const descricao =
    descricaoBruta.length > 160
      ? descricaoBruta.slice(0, 157) + "..."
      : descricaoBruta || "Página criada com LINKFORGE.";

  const imagem = validarUrl(pagina.image_url);

  return {
    title: titulo,
    description: descricao,
    openGraph: {
      type: "website",
      locale: "pt_BR",
      title: titulo,
      description: descricao,
      ...(imagem ? { images: [{ url: imagem }] } : {}),
    },
    twitter: {
      card: imagem ? "summary_large_image" : "summary",
      title: titulo,
      description: descricao,
      ...(imagem ? { images: [imagem] } : {}),
    },
  };
}

export default async function PaginaPublica({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: pagina, error } = await supabase
    .from("pages")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !pagina || pagina.published !== true) notFound();

  try {
    const { error: viewError } = await supabase
      .from("page_views")
      .insert({ page_id: pagina.id });

    if (viewError) {
      console.error("Erro ao registrar visualização:", viewError.message);
    }
  } catch (error) {
    console.error("Erro ao registrar visualização:", error);
  }

  const backgroundColor = validarCor(pagina.background_color, "#08090d");
  const primaryColor = validarCor(pagina.primary_color, "#a78bfa");

  const buttonRadius = estiloBotao(pagina.button_style);

  const template = [
    "product",
    "services",
    "portfolio",
    "links",
  ].includes(pagina.template)
    ? pagina.template
    : "product";

  const links: LinkItem[] = [];

  if (template === "links" && Array.isArray(pagina.links)) {
    for (const item of pagina.links) {
      if (!item || typeof item !== "object") continue;

      const link = item as { title?: unknown; url?: unknown };

      if (
        typeof link.title !== "string" ||
        typeof link.url !== "string" ||
        !link.title.trim()
      ) {
        continue;
      }

      const linkUrl = validarUrl(link.url);

      if (linkUrl) {
        links.push({
          title: link.title.trim(),
          url: linkUrl,
        });
      }
    }
  }

  const blocks: PageBlock[] = Array.isArray(pagina.blocks)
    ? pagina.blocks.filter(
        (item: unknown): item is PageBlock =>
          !!item &&
          typeof item === "object" &&
          typeof (item as PageBlock).id === "string" &&
          typeof (item as PageBlock).type === "string"
      )
    : [];

  const price =
    pagina.price !== null && pagina.price !== undefined
      ? Number(pagina.price).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      : null;

  const buttonText =
    template === "services"
      ? "Solicitar orçamento"
      : template === "portfolio"
        ? "Vamos conversar"
        : template === "links"
          ? "Acessar agora"
          : pagina.button_text || "Comprar agora";

  // Produto vende somente pelo checkout Pix do site: ignora qualquer link
  // externo antigo que ainda esteja gravado em button_url.
  const buttonUrl =
    template === "product" ? null : validarUrl(pagina.button_url);

  // Checkout próprio: só vale para o modelo produto, com preço válido e com
  // CHECKOUT_ENABLED=true. Se o checkout estiver desligado, o produto fica
  // sem botão de compra (não existe mais link externo para produto).
  const usaCheckout =
    getPaymentProvider().enabled &&
    process.env.CHECKOUT_ENABLED !== "false" &&
    template === "product" &&
    (reaisToCents(pagina.price) ?? 0) > 0;

  const buttonHref = usaCheckout
    ? `/checkout/${encodeURIComponent(slug)}`
    : buttonUrl;

  const button = buttonHref ? (
    <a
      href={buttonHref}
      {...(usaCheckout ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      className="group relative inline-flex min-h-14 items-center justify-center gap-3 overflow-hidden px-8 py-4 text-sm font-bold text-white shadow-2xl transition duration-300 hover:-translate-y-1 hover:brightness-110 active:scale-[0.98]"
      style={{
        background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}bb)`,
        borderRadius: buttonRadius,
        boxShadow: `0 12px 40px ${primaryColor}35`,
      }}
    >
      <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
      <span className="relative">{buttonText}</span>
      <span className="relative text-lg transition-transform duration-300 group-hover:translate-x-1">
        ↗
      </span>
    </a>
  ) : null;

  const image = validarUrl(pagina.image_url);

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white selection:bg-white/20"
      style={{
        background: `
          radial-gradient(ellipse at 15% 5%, ${primaryColor}22, transparent 38%),
          radial-gradient(ellipse at 90% 75%, ${primaryColor}14, transparent 40%),
          ${backgroundColor}
        `,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full blur-[130px]"
        style={{ backgroundColor: `${primaryColor}20` }}
      />

      <div className="relative z-10 mx-auto min-h-screen w-full max-w-7xl px-5 py-8 sm:px-8 md:py-12">
        {template === "product" && (
          <section className="mx-auto flex min-h-[85vh] max-w-6xl items-center">
            <div className="grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="order-2 space-y-7 lg:order-1">
                <div
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.25em]"
                  style={{
                    borderColor: `${primaryColor}55`,
                    backgroundColor: `${primaryColor}12`,
                    color: primaryColor,
                  }}
                >
                  <span
                    className="h-2 w-2 animate-pulse rounded-full"
                    style={{ backgroundColor: primaryColor }}
                  />
                  Disponível agora
                </div>

                <div>
                  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-white/40">
                    Apresentação exclusiva
                  </p>
                  <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
                    {pagina.title}
                  </h1>
                </div>

                {pagina.description && (
                  <p className="max-w-xl whitespace-pre-wrap text-base leading-8 text-white/60 sm:text-lg">
                    {pagina.description}
                  </p>
                )}

                {price && (
                  <div className="border-l-2 pl-5" style={{ borderColor: primaryColor }}>
                    <p className="mb-2 text-xs uppercase tracking-[0.25em] text-white/40">
                      Investimento
                    </p>
                    <p className="text-4xl font-black tracking-tight sm:text-5xl" style={{ color: primaryColor }}>
                      {price}
                    </p>
                  </div>
                )}

                {button && (
                  <div className="flex flex-col items-start gap-5 pt-2">
                    {button}
                    <p className="text-xs text-white/35">
                      Experiência segura e direta com o vendedor.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-5 border-t border-white/10 pt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                  <span>✦ Experiência premium</span>
                  <span>✦ LINKFORGE</span>
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <div
                  className="group relative mx-auto max-w-xl rounded-[32px] border border-white/10 bg-white/[0.045] p-3 shadow-2xl backdrop-blur-xl transition duration-500 hover:-translate-y-2"
                  style={{ boxShadow: `0 35px 100px ${primaryColor}16` }}
                >
                  <div
                    className="absolute -inset-1 -z-10 rounded-[36px] opacity-40 blur-2xl"
                    style={{ backgroundColor: primaryColor }}
                  />

                  {image ? (
                    <div className="relative overflow-hidden rounded-[25px] bg-black/20">
                      <img
                        src={image}
                        alt={pagina.title}
                        className="max-h-[620px] min-h-[300px] w-full object-cover transition duration-700 group-hover:scale-[1.035]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      <div className="absolute bottom-5 left-5 rounded-full border border-white/20 bg-black/35 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] backdrop-blur-xl">
                        LINKFORGE EXCLUSIVE
                      </div>
                    </div>
                  ) : (
                    <div
                      className="flex min-h-[380px] items-center justify-center rounded-[25px]"
                      style={{
                        background: `linear-gradient(145deg, ${primaryColor}35, #101018 70%)`,
                      }}
                    >
                      <span className="text-8xl font-black opacity-20">✦</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {template === "services" && (
          <section className="mx-auto flex min-h-[85vh] max-w-6xl items-center">
            <div className="grid w-full items-center gap-12 lg:grid-cols-2">
              <div>
                <div
                  className="mb-7 inline-flex rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.3em]"
                  style={{
                    color: primaryColor,
                    borderColor: `${primaryColor}55`,
                    backgroundColor: `${primaryColor}12`,
                  }}
                >
                  Serviços especializados
                </div>

                <h1 className="max-w-2xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
                  {pagina.title}
                  <span style={{ color: primaryColor }}>.</span>
                </h1>

                <div className="my-8 h-1 w-20 rounded-full" style={{ backgroundColor: primaryColor }} />

                {pagina.description && (
                  <p className="max-w-xl whitespace-pre-wrap text-base leading-8 text-white/60 sm:text-lg">
                    {pagina.description}
                  </p>
                )}

                {price && (
                  <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl sm:max-w-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                      A partir de
                    </p>
                    <p className="mt-2 text-3xl font-black" style={{ color: primaryColor }}>
                      {price}
                    </p>
                  </div>
                )}

                {button && <div className="mt-9">{button}</div>}
              </div>

              <div className="relative">
                <div
                  className="absolute -inset-8 rounded-full opacity-20 blur-[80px]"
                  style={{ backgroundColor: primaryColor }}
                />
                <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] p-3 shadow-2xl">
                  {image ? (
                    <img
                      src={image}
                      alt={pagina.title}
                      className="max-h-[600px] min-h-[300px] w-full rounded-[25px] object-cover"
                    />
                  ) : (
                    <div
                      className="flex min-h-[400px] items-center justify-center rounded-[25px]"
                      style={{
                        background: `linear-gradient(135deg, ${primaryColor}30, #111118)`,
                      }}
                    >
                      <span className="text-8xl opacity-20">✦</span>
                    </div>
                  )}

                  <div className="p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em]" style={{ color: primaryColor }}>
                      LINKFORGE / STUDIO
                    </p>
                    <p className="mt-2 text-lg font-bold">{pagina.title}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {template === "portfolio" && (
          <section className="mx-auto max-w-6xl py-8 md:py-16">
            <div className="mb-12 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
              <span className="text-xs font-black tracking-[0.3em]" style={{ color: primaryColor }}>
                PORTFÓLIO / SELECTED WORK
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/35">
                Apresentação profissional
              </span>
            </div>

            <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <p className="mb-5 text-xs uppercase tracking-[0.3em] text-white/40">
                  Ideias que ganham forma.
                </p>
                <h1 className="max-w-4xl text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl md:text-8xl">
                  {pagina.title}
                  <span style={{ color: primaryColor }}>.</span>
                </h1>
              </div>

              <div className="pb-2 text-sm text-white/40">
                <span style={{ color: primaryColor }}>●</span> Criatividade
                <br />
                <span className="mt-2 inline-block">● Identidade</span>
                <br />
                <span className="mt-2 inline-block">● Experiência</span>
              </div>
            </div>

            {image ? (
              <div className="group relative mt-12 overflow-hidden rounded-[28px] border border-white/10 bg-white/5">
                <img
                  src={image}
                  alt={pagina.title}
                  className="max-h-[680px] min-h-[280px] w-full object-cover transition duration-700 group-hover:scale-[1.025]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10">
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">
                    FEATURED PRESENTATION
                  </p>
                  <p className="mt-2 text-2xl font-black sm:text-4xl">
                    {pagina.title}
                  </p>
                </div>
              </div>
            ) : (
              <div
                className="mt-12 flex min-h-[350px] items-center justify-center rounded-[28px] border border-white/10"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor}25, #101018)`,
                }}
              >
                <span className="text-8xl font-black opacity-20">✦</span>
              </div>
            )}

            {pagina.description && (
              <div className="mt-12 grid gap-6 border-b border-white/10 pb-12 md:grid-cols-[180px_1fr]">
                <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: primaryColor }}>
                  Sobre o trabalho
                </p>
                <p className="max-w-3xl whitespace-pre-wrap text-base leading-8 text-white/60 sm:text-lg">
                  {pagina.description}
                </p>
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
              {price && (
                <p className="text-2xl font-black" style={{ color: primaryColor }}>
                  {price}
                </p>
              )}
              {button}
            </div>
          </section>
        )}

        {template === "links" && (
          <section className="mx-auto flex min-h-[85vh] max-w-lg items-center justify-center py-8">
            <div
              className="relative w-full overflow-hidden rounded-[35px] border border-white/10 bg-white/[0.045] p-7 text-center shadow-2xl backdrop-blur-2xl sm:p-10"
              style={{ boxShadow: `0 30px 100px ${primaryColor}16` }}
            >
              <div
                className="absolute -top-24 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full opacity-30 blur-[70px]"
                style={{ backgroundColor: primaryColor }}
              />

              <div className="relative">
                {image ? (
                  <div
                    className="mx-auto mb-7 h-28 w-28 rounded-full p-[3px]"
                    style={{
                      background: `linear-gradient(135deg, ${primaryColor}, #ffffff55)`,
                      boxShadow: `0 0 45px ${primaryColor}30`,
                    }}
                  >
                    <img
                      src={image}
                      alt={pagina.title}
                      className="h-full w-full rounded-full border-4 border-[#111116] object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="mx-auto mb-7 flex h-28 w-28 items-center justify-center rounded-full border text-4xl font-black"
                    style={{
                      borderColor: `${primaryColor}70`,
                      backgroundColor: `${primaryColor}15`,
                      color: primaryColor,
                    }}
                  >
                    {pagina.title.charAt(0).toUpperCase()}
                  </div>
                )}

                <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.35em]" style={{ color: primaryColor }}>
                  MY DIGITAL SPACE
                </p>

                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                  {pagina.title}
                </h1>

                {pagina.description && (
                  <p className="mx-auto mt-5 max-w-sm whitespace-pre-wrap text-sm leading-7 text-white/55">
                    {pagina.description}
                  </p>
                )}

                <div className="my-8 flex items-center gap-4">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/30">
                    Connect
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="flex flex-col gap-4">
                  {links.length > 0 ? (
                    links.map((link, index) => (
                      <a
                        key={`${index}-${link.url}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden px-6 py-4 text-sm font-bold text-white shadow-xl transition duration-300 hover:-translate-y-1 hover:brightness-110 active:scale-[0.98]"
                        style={{
                          background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}bb)`,
                          borderRadius: buttonRadius,
                          boxShadow: `0 12px 35px ${primaryColor}25`,
                        }}
                      >
                        <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
                        <span className="relative">{link.title}</span>
                        <span className="relative text-lg transition-transform duration-300 group-hover:translate-x-1">
                          ↗
                        </span>
                      </a>
                    ))
                  ) : (
                    <div className="w-full">{button}</div>
                  )}
                </div>

                {price && (
                  <p className="mt-6 text-xl font-bold" style={{ color: primaryColor }}>
                    {price}
                  </p>
                )}

                <div className="mt-10 border-t border-white/10 pt-6">
                  <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
                    DIGITAL IDENTITY · LINKFORGE
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {blocks.length > 0 && (
          <section className="mx-auto mt-10 flex w-full max-w-5xl flex-col gap-7">
            {blocks.map((bloco) => renderBloco(bloco, primaryColor))}
          </section>
        )}

        <footer className="relative mt-12 border-t border-white/[0.07] py-7 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-white/25">
            Crafted with <span style={{ color: primaryColor }}>✦</span> LINKFORGE
          </p>
        </footer>
      </div>
    </main>
  );
}
