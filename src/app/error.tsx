"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Erro({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Erro na página:", error.digest || error.message);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="mx-auto max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          Algo deu errado
        </p>

        <h1 className="mt-4 font-display text-4xl font-semibold">
          Não foi possível <span className="text-forge">carregar</span>
        </h1>

        <p className="mt-4 text-sm leading-6 text-white/60">
          Aconteceu um problema inesperado. Tente de novo; se continuar,
          volte ao início e tente mais tarde.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-primary">
            Tentar novamente
          </button>
          <Link href="/" className="btn btn-ghost">
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
