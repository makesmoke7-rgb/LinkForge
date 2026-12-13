
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { atualizarPagina } from "../../actions";
import ImageUploadEdit from "./image-upload-edit";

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
    <main className="min-h-screen px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard" className="text-sm text-white/60">
          ← Voltar ao painel
        </Link>

        <h1 className="mt-8 font-display text-3xl font-semibold">
          Editar <span className="text-forge">página</span>
        </h1>

        <p className="mt-3 text-white/60">
          Atualize as informações do seu produto.
        </p>

        <form action={atualizarPagina} className="card mt-8 space-y-5 p-6">
          <input type="hidden" name="id" value={pagina.id} />

          <label className="block text-sm">
            Nome do produto
            <input
              name="title"
              required
              maxLength={100}
              defaultValue={pagina.title}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <label className="block text-sm">
            Preço (R$)
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={pagina.price ?? ""}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <label className="block text-sm">
            Descrição
            <textarea
              name="description"
              rows={4}
              maxLength={2000}
              defaultValue={pagina.description ?? ""}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <ImageUploadEdit initialImageUrl={pagina.image_url ?? ""} />

          <label className="block text-sm">
            Link do WhatsApp ou checkout
            <input
              name="button_url"
              type="url"
              required
              defaultValue={pagina.button_url ?? ""}
              placeholder="https://..."
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <button type="submit" className="btn btn-primary w-full">
            Salvar alterações
          </button>
        </form>
      </div>
    </main>
  );
}
