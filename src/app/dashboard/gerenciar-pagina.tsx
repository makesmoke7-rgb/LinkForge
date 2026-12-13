
"use client";

import { useState } from "react";
import { excluirPagina, alternarPublicacao } from "./actions";

export default function GerenciarPagina({
  id,
  published,
}: {
  id: string;
  published: boolean;
}) {
  const [confirmar, setConfirmar] = useState(false);
  const [carregando, setCarregando] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={alternarPublicacao}>
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          className="btn btn-ghost"
          disabled={carregando}
        >
          {published ? "Despublicar" : "Publicar"}
        </button>
      </form>

      {!confirmar ? (
        <button
          type="button"
          onClick={() => setConfirmar(true)}
          className="btn btn-ghost text-red-400"
        >
          Excluir
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-red-400">
            Tem certeza?
          </span>

          <form
            action={async (formData) => {
              setCarregando(true);
              await excluirPagina(formData);
            }}
          >
            <input type="hidden" name="id" value={id} />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={carregando}
            >
              {carregando ? "Excluindo..." : "Sim, excluir"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setConfirmar(false)}
            className="btn btn-ghost"
          >
            Cancelar
          </button>
        </div>
      )}
    </div>
  );
}
