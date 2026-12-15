
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui";
import { AuthForm } from "./auth-form";

export const metadata: Metadata = {
  title: "Entrar — LINKFORGE",
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    modo?: string;
    erro?: string;
    redirect?: string;
    confirmado?: string;
  }>;
}) {
  const {
    modo,
    erro,
    redirect: destino,
    confirmado,
  } = await searchParams;

  const destinoSeguro =
    destino &&
    destino.startsWith("/") &&
    !destino.startsWith("//") &&
    !destino.includes("\\")
      ? destino
      : "/dashboard";

  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center px-5 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[420px] w-[620px] -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgb(255 122 89 / .22), transparent)",
        }}
      />

      <Link href="/" aria-label="LINKFORGE, página inicial" className="mb-8">
        <Logo />
      </Link>

      {confirmado === "1" && (
        <div
          role="status"
          className="mb-5 w-full max-w-md rounded-xl border border-aqua/30 bg-aqua/10 px-4 py-3 text-sm text-white/85"
        >
          E-mail confirmado com sucesso! Agora entre na sua conta para continuar.
        </div>
      )}

      <AuthForm
        modoInicial={modo === "cadastro" ? "cadastro" : "entrar"}
        erroInicial={
          erro === "confirmacao"
            ? "Não foi possível confirmar seu e-mail. Tente entrar ou criar a conta novamente."
            : ""
        }
        destino={destinoSeguro}
      />

      <Link
        href="/"
        className="mt-8 text-sm text-white/50 transition hover:text-white"
      >
        ← Voltar ao início
      </Link>
    </main>
  );
}
