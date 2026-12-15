
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function destinoValido(destino: string | null) {
  if (
    !destino ||
    !destino.startsWith("/") ||
    destino.startsWith("//") ||
    destino.includes("\\")
  ) {
    return null;
  }

  return destino;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const destino = destinoValido(searchParams.get("next"));

  if (!code) {
    const url = new URL("/login", origin);
    url.searchParams.set("erro", "confirmacao");

    if (destino) url.searchParams.set("redirect", destino);

    return NextResponse.redirect(url);
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Erro na confirmação:", error.message);

    const url = new URL("/login", origin);
    url.searchParams.set("erro", "confirmacao");

    if (destino) url.searchParams.set("redirect", destino);

    return NextResponse.redirect(url);
  }

  // A confirmação foi concluída. O usuário deverá entrar manualmente.
  await supabase.auth.signOut();

  if (destino) {
    const url = new URL("/login", origin);
    url.searchParams.set("redirect", destino);
    url.searchParams.set("confirmado", "1");

    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(`${origin}/`);
}
