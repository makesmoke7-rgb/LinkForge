
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditorVisual from "./editor-visual";

export default async function EditarPagina({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: pagina, error } = await supabase
    .from("pages")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !pagina) notFound();

  return (
    <main className="min-h-screen px-5 py-10">
      <div className="mx-auto max-w-[1500px]">
        <Link
          href="/dashboard"
          className="text-sm text-white/60 transition hover:text-white"
        >
          ← Voltar ao painel
        </Link>

        <div className="mt-8">
          <h1 className="font-display text-3xl font-semibold md:text-4xl">
            Editor <span className="text-forge">visual</span>
          </h1>

          <p className="mt-3 text-white/60">
            Personalize sua página e acompanhe as alterações em tempo real.
          </p>
        </div>

        <EditorVisual pagina={pagina} />
      </div>
    </main>
  );
}
