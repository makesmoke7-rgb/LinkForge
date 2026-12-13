"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);
    setMessage(error ? error.message : "Login realizado!");
  }

  async function handleSignup() {
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);
    setMessage(error ? error.message : "Cadastro realizado! Verifique seu e-mail.");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#080b14] p-6 text-white">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-white/5 p-8"
      >
        <h1 className="text-3xl font-bold">LINKFORGE</h1>
        <p className="text-white/60">Entre na sua conta ou crie uma nova.</p>

        <input
          type="email"
          required
          placeholder="Seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none"
        />

        <input
          type="password"
          required
          minLength={6}
          placeholder="Sua senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none"
        />

        <button
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 p-4 font-semibold disabled:opacity-50"
        >
          {loading ? "Aguarde..." : "Entrar"}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={handleSignup}
          className="w-full rounded-xl border border-white/20 p-4"
        >
          Criar conta
        </button>

        {message && <p className="text-sm text-white/70">{message}</p>}
      </form>
    </main>
  );
}
