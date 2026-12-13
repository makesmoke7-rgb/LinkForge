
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
          Atualize seu produto e personalize o visual da página.
        </p>

        <form action={atualizarPagina} className="card mt-8 space-y-5 p-6">
          <input type="hidden" name="id" value={pagina.id} />

          <h2 className="text-lg font-semibold">Informações do produto</h2>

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

          <div className="border-t border-white/10 pt-6">
            <h2 className="text-lg font-semibold">Personalização visual</h2>
            <p className="mt-2 text-sm text-white/50">
              Escolha as cores e o formato dos botões da sua página.
            </p>
          </div>

          <label className="flex items-center justify-between gap-4 text-sm">
            Cor de fundo
            <input
              type="color"
              name="background_color"
              defaultValue={pagina.background_color || "#08090d"}
              className="h-12 w-16 cursor-pointer rounded-lg border-0 bg-transparent"
            />
          </label>

          <label className="flex items-center justify-between gap-4 text-sm">
            Cor principal
            <input
              type="color"
              name="primary_color"
              defaultValue={pagina.primary_color || "#9333ea"}
              className="h-12 w-16 cursor-pointer rounded-lg border-0 bg-transparent"
            />
          </label>

          <label className="block text-sm">
            Formato do botão
            <select
              name="button_style"
              defaultValue={pagina.button_style || "rounded"}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#11131b] p-3"
            >
              <option value="rounded">Arredondado</option>
              <option value="square">Quadrado</option>
              <option value="pill">Pílula</option>
            </select>
          </label>

          <button type="submit" className="btn btn-primary w-full">
            Salvar alterações
          </button>
        </form>
      </div>
    </main>
  );
}
