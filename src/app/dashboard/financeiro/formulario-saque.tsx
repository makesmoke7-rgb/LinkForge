"use client";

import { useRef, useState, useTransition } from "react";
import { solicitarSaque } from "./actions";

export default function FormularioSaque() {
  const formRef = useRef<HTMLFormElement>(null);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [carregando, startTransition] = useTransition();

  function enviar(formData: FormData) {
    setMensagem("");
    setSucesso(false);

    startTransition(async () => {
      const resultado = await solicitarSaque(formData);

      setMensagem(resultado.message);
      setSucesso(resultado.success);

      if (resultado.success) {
        formRef.current?.reset();
      }
    });
  }

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
      <h2 className="text-lg font-semibold">Solicitar saque</h2>

      <p className="mt-1 text-sm text-white/50">
        Preencha seus dados para solicitar a retirada do saldo disponível.
      </p>

      <form
        ref={formRef}
        action={enviar}
        className="mt-5 grid gap-4 md:grid-cols-2"
      >
        <div>
          <label className="mb-2 block text-sm text-white/70">
            Nome completo
          </label>
          <input
            name="full_name"
            required
            minLength={3}
            maxLength={120}
            autoComplete="name"
            placeholder="Seu nome completo"
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-violet-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-white/70">
            CPF
          </label>
          <input
            name="cpf"
            required
            inputMode="numeric"
            maxLength={14}
            placeholder="000.000.000-00"
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-violet-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-white/70">
            Chave Pix
          </label>
          <input
            name="pix_key"
            required
            maxLength={200}
            placeholder="Sua chave Pix"
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-violet-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-white/70">
            WhatsApp com DDD
          </label>
          <input
            name="whatsapp"
            required
            inputMode="tel"
            maxLength={18}
            autoComplete="tel"
            placeholder="(00) 00000-0000"
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-violet-400"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm text-white/70">
            Valor do saque (R$)
          </label>
          <input
            name="amount"
            type="number"
            required
            min="0.01"
            step="0.01"
            inputMode="decimal"
            placeholder="0,00"
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-violet-400"
          />
        </div>

        {mensagem && (
          <p
            role="status"
            className={`md:col-span-2 rounded-xl border p-3 text-sm ${
              sucesso
                ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                : "border-rose-400/20 bg-rose-400/10 text-rose-300"
            }`}
          >
            {mensagem}
          </p>
        )}

        <button
          type="submit"
          disabled={carregando}
          className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50 md:col-span-2"
        >
          {carregando ? "Enviando..." : "Solicitar saque"}
        </button>
      </form>

      <p className="mt-4 text-xs leading-5 text-white/40">
        As solicitações ficam pendentes até serem analisadas. O envio do
        formulário não realiza uma transferência Pix automática.
      </p>
    </section>
  );
}
