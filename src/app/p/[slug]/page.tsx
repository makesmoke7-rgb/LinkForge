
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

  if (error || !pagina) notFound();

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

  return (
    <main
      className="min-h-screen px-5 py-12 text-white"
      style={{ backgroundColor }}
    >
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

            {pagina.price !== null && pagina.price !== undefined && (
              <p
                className="text-3xl font-bold"
                style={{ color: primaryColor }}
              >
                {Number(pagina.price).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </p>
            )}

            {pagina.button_url && (
              <a
                href={pagina.button_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full px-6 py-4 text-center font-bold text-white transition hover:opacity-90"
                style={{
                  backgroundColor: primaryColor,
                  borderRadius: buttonRadius,
                }}
              >
                {pagina.button_text || "Comprar agora"}
              </a>
            )}
          </div>
        </article>

        <p className="mt-8 text-center text-xs text-white/30">
          Página criada com LINKFORGE
        </p>
      </div>
    </main>
  );
}
