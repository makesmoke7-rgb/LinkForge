
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Modo = "entrar" | "cadastro";

function traduzir(msg: string) {
  const m = msg.toLowerCase();

  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar.";
  if (m.includes("already registered")) return "Este e-mail já está cadastrado.";
  if (m.includes("password")) return "Senha inválida. Use pelo menos 8 caracteres.";
  if (m.includes("rate limit") || m.includes("too many")) return "Muitas tentativas. Aguarde um pouco.";

  console.error("Erro de autenticação:", msg);
  return "Não foi possível concluir. Tente novamente em instantes.";
}

const campo =
  "h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-gold/60 focus:bg-white/[0.07]";

export function AuthForm({
  modoInicial,
  erroInicial,
  destino = "/dashboard",
}: {
  modoInicial: Modo;
  erroInicial: string;
  destino?: string;
}) {
  const router = useRouter();
  const [modo, setModo] = useState<Modo>(modoInicial);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(erroInicial);
  const [aviso, setAviso] = useState("");

  const cadastro = modo === "cadastro";

  function trocar(novo: Modo) {
    setModo(novo);
    setErro("");
    setAviso("");
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro("");
    setAviso("");

    try {
      const supabase = createClient();

      if (cadastro) {
        const callbackUrl = new URL(
          "/auth/callback",
          window.location.origin
        );

        callbackUrl.searchParams.set("next", destino);

        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            emailRedirectTo: callbackUrl.toString(),
          },
        });

        if (error) {
          setErro(traduzir(error.message));
        } else if (data.session) {
          router.replace(destino);
          router.refresh();
          return;
        } else if (data.user && data.user.identities?.length === 0) {
          setErro("Este e-mail já está cadastrado. Tente entrar.");
        } else {
          setAviso(
            "Conta criada! Enviamos um link de confirmação para seu e-mail. Depois da confirmação, entre novamente para continuar."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });

        if (error) {
          setErro(traduzir(error.message));
        } else {
          router.replace(destino);
          router.refresh();
          return;
        }
      }
    } catch {
      setErro("Não foi possível conectar. Tente novamente em instantes.");
    }

    setCarregando(false);
  }

  return (
    <div className="card w-full max-w-md p-8">
      <div
        role="tablist"
        aria-label="Acesso"
        className="grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
      >
        {(["entrar", "cadastro"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={modo === m}
            onClick={() => trocar(m)}
            className={`h-10 rounded-full text-sm font-semibold transition ${
              modo === m
                ? "bg-white/10 text-white"
                : "text-white/50 hover:text-white"
            }`}
          >
            {m === "entrar" ? "Entrar" : "Criar conta"}
          </button>
        ))}
      </div>

      <h1 className="mt-7 font-display text-2xl font-semibold">
        {cadastro ? "Crie sua conta grátis" : "Bem-vindo de volta"}
      </h1>

      <p className="mt-2 text-sm text-white/55">
        {cadastro
          ? "Comece no plano FREE, sem cartão."
          : "Entre para acessar seu painel."}
      </p>

      <form onSubmit={enviar} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-medium text-white/60"
          >
            E-mail
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={campo}
          />
        </div>

        <div>
          <label
            htmlFor="senha"
            className="mb-1.5 block text-xs font-medium text-white/60"
          >
            Senha
          </label>
          <input
            id="senha"
            type="password"
            required
            minLength={8}
            autoComplete={cadastro ? "new-password" : "current-password"}
            placeholder="Mínimo de 8 caracteres"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className={campo}
          />
        </div>

        {erro && (
          <p
            role="alert"
            className="rounded-xl border border-rose/30 bg-rose/10 px-4 py-3 text-sm text-white/85"
          >
            {erro}
          </p>
        )}

        {aviso && (
          <p
            role="status"
            className="rounded-xl border border-aqua/30 bg-aqua/10 px-4 py-3 text-sm text-white/85"
          >
            {aviso}
          </p>
        )}

        <button
          type="submit"
          disabled={carregando}
          className="btn btn-primary w-full disabled:opacity-60"
        >
          {carregando
            ? "Aguarde..."
            : cadastro
              ? "Criar conta"
              : "Entrar"}
        </button>
      </form>
    </div>
  );
}
