import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Next.js 16: "proxy" substitui o antigo "middleware".
// Atualiza a sessão do Supabase, protege /dashboard e evita /login para quem já entrou.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getClaims valida o token JWT; não confie em getSession() no servidor.
  const { data } = await supabase.auth.getClaims();
  const logado = !!data?.claims;
  const { pathname } = request.nextUrl;

  const redirecionar = (destino: string) => {
    const r = NextResponse.redirect(new URL(destino, request.url));
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (pathname.startsWith("/dashboard") && !logado) return redirecionar("/login");
  if (pathname === "/login" && logado) return redirecionar("/dashboard");

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
