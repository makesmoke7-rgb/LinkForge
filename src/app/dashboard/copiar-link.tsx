
"use client";

export default function CopiarLink({ slug }: { slug: string }) {
  async function copiar() {
    const url = `${window.location.origin}/p/${slug}`;

    try {
      await navigator.clipboard.writeText(url);
      alert("Link copiado!");
    } catch {
      alert("Não foi possível copiar o link.");
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="btn btn-ghost"
    >
      Copiar link
    </button>
  );
}
