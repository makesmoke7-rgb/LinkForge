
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
    .eq("published", true)
    .single();

  if (error || !pagina) notFound();

  return (
    <main className="min-h-screen bg-[#08090d] px-5 py-12 text-white">
      <div className="mx-auto max-w-xl">
        <div className="mb-8 text-center">
          <span className="text-sm font-bold tracking-[0.3em] text-purple-400">
            LINKFORGE
          </span>
        </div>

        <article className="overflow-hidden rounded-3xl border border-white/10 bg-[#11131b] shadow-2xl">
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
              <p className="text-3xl font-bold text-purple-400">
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
                className="block w-full rounded-xl bg-purple-600 px-6 py-4 text-center font-bold transition hover:bg-purple-500"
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
