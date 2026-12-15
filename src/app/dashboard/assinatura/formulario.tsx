
"use client";

import { useActionState } from "react";
import {
  criarPixAssinatura,
  type PixSubscriptionResult,
} from "./actions";

const estadoInicial: PixSubscriptionResult = {
  success: false,
  message: "",
  pix: undefined,
};

export default function FormularioAssinatura({
  planoPro,
}: {
  planoPro: boolean;
}) {
  const [estado, formAction, pendente] = useActionState(
    criarPixAssinatura,
    estadoInicial,
  );

  async function copiarPix() {
    if (!estado.pix) return;

    try {
      await navigator.clipboard.writeText(estado.pix);
      alert("Código Pix copiado!");
    } catch {
      alert("Não foi possível copiar. Selecione e copie o código manualmente.");
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-violet-300/15 bg-black/20 p-4">
      <p className="text-sm font-semibold text-white">
        {planoPro ? "Renovar o LINKFORGE Pro" : "Desbloquear o LINKFORGE Pro"}
      </p>

      <p className="mt-1 text-xs leading-5 text-white/55">
        R$ 29,99 por 30 dias. Informe seus dados para gerar a cobrança Pix.
      </p>

      <form action={formAction} className="mt-4 space-y-3">
        <div>
          <label
            htmlFor="cpf"
            className="mb-1.5 block text-xs font-medium text-white/65"
          >
            CPF do pagador
          </label>

          <input
            id="cpf"
            name="cpf"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Somente números ou com pontuação"
            maxLength={14}
            required
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-400"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-xs font-medium text-white/65"
          >
            Telefone com DDD
          </label>

          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Ex.: 62999999999"
            maxLength={15}
            required
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-400"
          />
        </div>

        <button
          type="submit"
          disabled={pendente}
          className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-wait disabled:opacity-50"
        >
          {pendente ? "Gerando Pix..." : "Gerar Pix de R$ 29,99"}
        </button>
      </form>

      {estado.message && (
        <div
          className={`mt-4 rounded-xl border p-3 text-sm ${
            estado.success
              ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
              : "border-red-400/20 bg-red-400/10 text-red-200"
          }`}
        >
          {estado.message}
        </div>
      )}

      {estado.pix && (
        <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4">
          <p className="text-sm font-semibold text-white">
            Pix copia e cola
          </p>

          <textarea
            readOnly
            value={estado.pix}
            rows={4}
            className="mt-3 w-full resize-none rounded-lg border border-white/10 bg-white/[0.05] p-3 text-xs leading-5 text-white/75 outline-none"
          />

          <button
            type="button"
            onClick={copiarPix}
            className="mt-3 w-full rounded-xl border border-violet-400/30 bg-violet-500/15 px-4 py-3 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/25"
          >
            Copiar código Pix
          </button>

          <p className="mt-3 text-center text-xs text-white/45">
            Após o pagamento ser confirmado pela CashinPay, seu plano Pro será ativado.
          </p>
        </div>
      )}
    </div>
  );
}
