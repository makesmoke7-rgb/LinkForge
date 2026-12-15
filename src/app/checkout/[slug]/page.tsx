import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatBRL, reaisToCents, MIN_PIX_CENTS, MAX_PIX_CENTS } from "@/lib/money";
import { getPaymentProvider } from "@/lib/payments/cashinpay";
import { criarPedido } from "./actions";

export const metadata: Metadata = {
  title: "Finalizar compra",
  robots: { index: false, follow: false },
};

const MENSAGENS_ERRO: Record<string, string> = {
  nome: "Informe seu nome completo.",
  email: "Informe um e-mail válido.",
  telefone: "Informe um telefone válido com DDD.",
  cpf: "Informe um CPF válido.",
  requisicao: "Não foi possível processar o envio. Recarregue a página e tente novamente.",
  indisponivel: "O pagamento ainda não está disponível para esta página.",
  produto: "Esta página não possui um produto à venda.",
  preco: "O preço deste produto precisa estar entre R$ 5,00 e R$ 10.000,00 para pagamento via Pix.",
  cobranca: "Não foi possível iniciar o pagamento. Tente novamente em instantes.",
  erro: "Algo deu errado. Tente novamente em instantes.",
};

function validarCor(cor: string | null | undefined, padrao: string) {
  return cor && /^#[0-9a-fA-F]{6}$/.test(cor) ? cor : padrao;
}

function validarUrl(valor?: string | null) {
  if (!valor) return null;
  try {
    const url = new URL(valor);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

function raioBotao(estilo?: string | null) {
  if (estilo === "square") return "10px";
  if (estilo === "pill") return "999px";
  return "18px";
}

const campo =
  "w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-base text-white placeholder:text-white/35 outline-none transition focus:border-[var(--accent)] focus:bg-white/[0.07]";

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ erro?: string }>;
}) {
  const { slug } = await params;
  const { erro } = await searchParams;

  const supabase = await createClient();

  const { data: pagina } = await supabase
    .from("pages")
    .select(
      "id, title, description, price, image_url, template, published, background_color, primary_color, button_style",
    )
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (!pagina || pagina.template !== "product") notFound();

  const cents = reaisToCents(pagina.price);
  if (cents === null || cents < MIN_PIX_CENTS || cents > MAX_PIX_CENTS) notFound();

  const background = validarCor(pagina.background_color, "#08090d");
  const accent = validarCor(pagina.primary_color, "#a78bfa");
  const radius = raioBotao(pagina.button_style);
  const image = validarUrl(pagina.image_url);
  const price = formatBRL(cents);

  const provider = getPaymentProvider();
  const mensagemErro = erro ? MENSAGENS_ERRO[erro] ?? MENSAGENS_ERRO.erro : null;
  const idempotencyKey = crypto.randomUUID();

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white selection:bg-white/20"
      style={{
        ["--accent" as string]: accent,
        background: `
          radial-gradient(ellipse at 15% 5%, ${accent}22, transparent 38%),
          radial-gradient(ellipse at 90% 80%, ${accent}14, transparent 40%),
          ${background}
        `,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 md:py-14">
        <a
          href={`/p/${slug}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
        >
          <span aria-hidden>←</span> Voltar para a página
        </a>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur">
            {image && (
              <img
                src={image}
                alt={pagina.title}
                className="max-h-[360px] w-full object-cover"
              />
            )}
            <div className="p-6 sm:p-8">
              <p
                className="mb-3 text-xs font-semibold uppercase tracking-[0.25em]"
                style={{ color: accent }}
              >
                Resumo do pedido
              </p>
              <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                {pagina.title}
              </h1>
              {pagina.description && (
                <p className="mt-4 whitespace-pre-wrap text-base leading-7 text-white/65">
                  {pagina.description}
                </p>
              )}
            </div>
          </section>

          <section className="h-fit rounded-3xl border border-white/10 bg-black/30 p-6 backdrop-blur sm:p-8 lg:sticky lg:top-8">
            <p className="text-sm text-white/55">Total</p>
            <p
              className="mt-1 text-4xl font-black tracking-tight sm:text-5xl"
              style={{ color: accent }}
            >
              {price}
            </p>

            {mensagemErro && (
              <div
                role="alert"
                className="mt-6 rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"
              >
                {mensagemErro}
              </div>
            )}

            {provider.enabled ? (
              <form action={criarPedido} className="mt-6 space-y-4">
                <input type="hidden" name="slug" value={slug} />
                <input type="hidden" name="idempotency_key" value={idempotencyKey} />

                <div>
                  <label htmlFor="buyer_name" className="mb-2 block text-sm font-medium text-white/75">
                    Nome completo
                  </label>
                  <input
                    id="buyer_name"
                    name="buyer_name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    className={campo}
                  />
                </div>

                <div>
                  <label htmlFor="buyer_email" className="mb-2 block text-sm font-medium text-white/75">
                    E-mail
                  </label>
                  <input
                    id="buyer_email"
                    name="buyer_email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    inputMode="email"
                    className={campo}
                  />
                </div>

                <div>
                  <label htmlFor="buyer_phone" className="mb-2 block text-sm font-medium text-white/75">
                    Telefone com DDD
                  </label>
                  <input
                    id="buyer_phone"
                    name="buyer_phone"
                    type="tel"
                    required
                    minLength={10}
                    maxLength={20}
                    placeholder="(62) 99999-9999"
                    autoComplete="tel"
                    inputMode="tel"
                    className={campo}
                  />
                </div>

                <div>
                  <label htmlFor="buyer_document" className="mb-2 block text-sm font-medium text-white/75">
                    CPF
                  </label>
                  <input
                    id="buyer_document"
                    name="buyer_document"
                    type="text"
                    required
                    minLength={11}
                    maxLength={14}
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                    autoComplete="off"
                    className={campo}
                  />
                </div>

                <p className="text-xs leading-5 text-white/45">
                  Ao continuar, você declara que leu os{" "}
                  <a href="/termos" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">Termos de Uso</a>{" "}
                  e a{" "}
                  <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">Política de Privacidade</a>.
                </p>

                <button
                  type="submit"
                  className="mt-2 inline-flex min-h-14 w-full items-center justify-center px-8 py-4 text-base font-bold text-white shadow-2xl transition duration-300 hover:brightness-110 active:scale-[0.98]"
                  style={{
                    background: `linear-gradient(135deg, ${accent}, ${accent}bb)`,
                    borderRadius: radius,
                    boxShadow: `0 12px 40px ${accent}35`,
                  }}
                >
                  Continuar para o pagamento
                </button>
              </form>
            ) : (
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="font-semibold text-white">Pagamento indisponível no momento</p>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  A compra por esta página ainda não foi liberada. Nenhum valor será
                  cobrado. Volte mais tarde ou fale diretamente com o vendedor.
                </p>
                <a
                  href={`/p/${slug}`}
                  className="mt-4 inline-flex text-sm font-semibold underline-offset-4 hover:underline"
                  style={{ color: accent }}
                >
                  Voltar para a página
                </a>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
