
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

  // Registra a visualização da página pública
  // A falha no registro não impede a página de abrir.
  try {
    await supabase
      .from("page_views")
      .insert({ page_id: pagina.id });
  } catch (error) {
    console.error("Erro ao registrar visualização:", error);
  }

  const backgroundColor = /^#[0-9a-fA-F]{6}$/.test(
    pagina.background_color || ""
  )
    ? pagina.background_color
    : "#08090d";

  const primaryColor = /^#[0-9a-fA-F]{6}$/.test(
    pagina.primary_color || ""
  )
    ? pagina.primary_color
    : "#9333ea";

  const buttonRadius =
    pagina.button_style === "square"
      ? "0.5rem"
      : pagina.button_style === "pill"
        ? "9999px"
        : "0.75rem";

  const template = [
    "product",
    "services",
    "portfolio",
    "links",
  ].includes(pagina.template)
    ? pagina.template
    : "product";

  const price =
    pagina.price !== null && pagina.price !== undefined
      ? Number(pagina.price).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      : null;

  const button = (
    <a
      href={pagina.button_url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block px-8 py-4 text-center font-bold text-white transition hover:opacity-90"
      style={{
        backgroundColor: primaryColor,
        borderRadius: buttonRadius,
      }}
    >
      {template === "services"
        ? "Solicitar orçamento"
        : template === "portfolio"
          ? "Entrar em contato"
          : template === "links"
            ? "Acessar link"
            : pagina.button_text || "Comprar agora"}
    </a>
  );

  return (
    <main
      className="min-h-screen px-5 py-12 text-white"
      style={{ backgroundColor }}
    >
      <div className="mx-auto max-w-4xl">
        {template === "product" && (
          <div className="mx-auto max-w-xl">
            <div className="mb-8 text-center">
              <span
                className="text-sm font-bold tracking-[0.3em]"
                style={{ color: primaryColor }}
              >
                LINKFORGE
              </span>
            </div>

            <article className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl">
              {pagina.image_url && (
                <img
                  src={pagina.image_url}
                  alt={pagina.title}
                  className="max-h-[420px] w-full object-cover"
                />
              )}

              <div className="space-y-5 p-6">
                <h1 className="text-3xl font-bold">
                  {pagina.title}
                </h1>

                {pagina.description && (
                  <p className="whitespace-pre-wrap leading-relaxed text-white/65">
                    {pagina.description}
                  </p>
                )}

                {price && (
                  <p
                    className="text-3xl font-bold"
                    style={{ color: primaryColor }}
                  >
                    {price}
                  </p>
                )}

                {button}
              </div>
            </article>
          </div>
        )}

        {template === "services" && (
          <section className="mx-auto max-w-2xl py-12 text-center">
            <span
              className="text-xs font-bold uppercase tracking-[0.35em]"
              style={{ color: primaryColor }}
            >
              Serviços profissionais
            </span>

            <h1 className="mt-6 text-4xl font-bold md:text-6xl">
              {pagina.title}
            </h1>

            {pagina.image_url && (
              <img
                src={pagina.image_url}
                alt={pagina.title}
                className="mx-auto mt-8 max-h-80 w-full rounded-3xl object-cover"
              />
            )}

            {pagina.description && (
              <p className="mx-auto mt-8 max-w-xl whitespace-pre-wrap text-lg leading-relaxed text-white/65">
                {pagina.description}
              </p>
            )}

            <div className="mt-8">
              {price && (
                <p
                  className="mb-6 text-3xl font-bold"
                  style={{ color: primaryColor }}
                >
                  {price}
                </p>
              )}
              {button}
            </div>
          </section>
        )}

        {template === "portfolio" && (
          <section className="mx-auto max-w-3xl py-8">
            <span
              className="text-xs font-bold uppercase tracking-[0.3em]"
              style={{ color: primaryColor }}
            >
              Portfólio
            </span>

            <h1 className="mt-5 text-5xl font-bold md:text-7xl">
              {pagina.title}
            </h1>

            {pagina.description && (
              <p className="mt-6 max-w-2xl whitespace-pre-wrap text-lg leading-relaxed text-white/65">
                {pagina.description}
              </p>
            )}

            {pagina.image_url && (
              <div className="mt-10 overflow-hidden rounded-3xl border border-white/10">
                <img
                  src={pagina.image_url}
                  alt={pagina.title}
                  className="max-h-[550px] w-full object-cover"
                />
              </div>
            )}

            <div className="mt-8">
              {button}
            </div>
          </section>
        )}

        {template === "links" && (
          <section className="mx-auto max-w-md py-12 text-center">
            {pagina.image_url && (
              <img
                src={pagina.image_url}
                alt={pagina.title}
                className="mx-auto mb-6 h-28 w-28 rounded-full border-2 object-cover"
                style={{ borderColor: primaryColor }}
              />
            )}

            <h1 className="text-3xl font-bold">
              {pagina.title}
            </h1>

            {pagina.description && (
              <p className="mt-4 whitespace-pre-wrap text-white/60">
                {pagina.description}
              </p>
            )}

            <div className="mt-8">
              {button}
            </div>
          </section>
        )}

        <p className="mt-16 text-center text-xs text-white/30">
          Página criada com LINKFORGE
        </p>
      </div>
    </main>
  );
}
