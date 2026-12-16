import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="mx-auto max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          Erro 404
        </p>

        <h1 className="mt-4 font-display text-4xl font-semibold">
          Página <span className="text-forge">não encontrada</span>
        </h1>

        <p className="mt-4 text-sm leading-6 text-white/60">
          O endereço que você abriu não existe ou a página foi despublicada
          pelo dono. Confira o link e tente novamente.
        </p>

        <Link href="/" className="btn btn-primary mt-8">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
