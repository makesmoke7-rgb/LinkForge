"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function PixAcoes({
  codigo,
  aguardando,
  cor,
}: {
  codigo: string;
  aguardando: boolean;
  cor: string;
}) {
  const router = useRouter();
  const campoRef = useRef<HTMLTextAreaElement>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!aguardando) return;

    const intervalo = setInterval(() => {
      router.refresh();
    }, 5000);

    return () => clearInterval(intervalo);
  }, [aguardando, router]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
    } catch {
      campoRef.current?.select();
      document.execCommand("copy");
    }

    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  return (
    <div className="mt-6 space-y-4">
      <textarea
        ref={campoRef}
        readOnly
        value={codigo}
        rows={5}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.04] p-4 font-mono text-xs leading-5 text-white/80 outline-none"
      />

      <button
        type="button"
        onClick={copiar}
        className="inline-flex min-h-14 w-full items-center justify-center rounded-2xl px-8 py-4 text-base font-bold text-white shadow-2xl transition hover:brightness-110 active:scale-[0.98]"
        style={{
          background: `linear-gradient(135deg, ${cor}, ${cor}bb)`,
          boxShadow: `0 12px 40px ${cor}35`,
        }}
      >
        {copiado ? "Código copiado ✓" : "Copiar código Pix"}
      </button>

      {aguardando && (
        <p className="text-center text-xs text-white/45">
          Aguardando o pagamento… esta tela atualiza sozinha.
        </p>
      )}
    </div>
  );
}
