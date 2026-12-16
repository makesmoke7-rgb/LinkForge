// Avisa o vendedor por e-mail quando um pedido é pago.
// Chamado pelo webhook da CashinPay. Nunca deve derrubar o webhook:
// quem chama trata qualquer erro.

import type { createAdminClient } from "@/lib/supabase/admin";
import { enviarEmail, escaparHtml } from "@/lib/email";
import { formatBRL, reaisToCents } from "@/lib/money";
import { enviarPushParaUsuario } from "@/lib/push";

type Admin = ReturnType<typeof createAdminClient>;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://linkforge.makesmoke7.workers.dev";

function limparLinha(valor: unknown, limite: number): string {
  return String(valor ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, limite);
}

function whatsappDoComprador(telefone: unknown): string | null {
  const digitos = String(telefone ?? "").replace(/\D/g, "");
  if (digitos.length < 10 || digitos.length > 13) return null;

  const comPais =
    digitos.startsWith("55") &&
    (digitos.length === 12 || digitos.length === 13)
      ? digitos
      : `55${digitos}`;

  return `https://wa.me/${comPais}`;
}

export async function avisarVendedorDaVenda(
  admin: Admin,
  orderId: string,
): Promise<void> {
  const { data: pedido, error } = await admin
    .from("orders")
    .select(
      "id, seller_id, status, amount, product_title, buyer_name, buyer_email, buyer_phone",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error || !pedido || pedido.status !== "paid") return;

  // Notificação no celular. Falha aqui não impede o e-mail abaixo.
  try {
    const produtoPush = limparLinha(pedido.product_title, 80) || "Seu produto";
    const valorPush = formatBRL(reaisToCents(pedido.amount) ?? 0);

    await enviarPushParaUsuario(
      admin,
      pedido.seller_id,
      {
        title: "Você vendeu!",
        body: `${produtoPush} · ${valorPush}`,
        url: "/dashboard/pedidos",
        tag: `venda-${pedido.id}`,
      },
      // Mesmo pedido avisado duas vezes (webhook repetido) substitui o aviso.
      { topic: String(pedido.id).replace(/-/g, "").slice(0, 32) },
    );
  } catch (e) {
    console.error(
      "Erro ao enviar push de venda:",
      e instanceof Error ? e.message : "desconhecido",
    );
  }

  const { data: usuario, error: usuarioError } =
    await admin.auth.admin.getUserById(pedido.seller_id);

  const emailVendedor = usuario?.user?.email;

  if (usuarioError || !emailVendedor) {
    console.error(
      "Aviso de venda: e-mail do vendedor não encontrado.",
      usuarioError?.message ?? "sem e-mail",
    );
    return;
  }

  const produto = limparLinha(pedido.product_title, 120) || "seu produto";
  const comprador = limparLinha(pedido.buyer_name, 120) || "Não informado";
  const emailComprador = limparLinha(pedido.buyer_email, 160);
  const telefone = limparLinha(pedido.buyer_phone, 30);
  const whatsapp = whatsappDoComprador(pedido.buyer_phone);
  const valor = formatBRL(reaisToCents(pedido.amount) ?? 0);
  const painel = `${SITE_URL}/dashboard/pedidos`;

  const linhas: [string, string][] = [
    ["Produto", produto],
    ["Valor", valor],
    ["Comprador", comprador],
  ];

  if (emailComprador) linhas.push(["E-mail", emailComprador]);
  if (telefone) linhas.push(["Telefone", telefone]);

  const tabelaHtml = linhas
    .map(
      ([rotulo, texto]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6b7280">${escaparHtml(rotulo)}</td><td style="padding:6px 0;font-weight:600">${escaparHtml(texto)}</td></tr>`,
    )
    .join("");

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#111827">
<h2 style="margin:0 0 8px">Você fez uma venda!</h2>
<p style="margin:0 0 16px;color:#374151">O pagamento Pix foi confirmado. Entre em contato com o comprador para combinar a entrega.</p>
<table style="border-collapse:collapse;font-size:15px">${tabelaHtml}</table>
<p style="margin:24px 0 8px">${
    whatsapp
      ? `<a href="${escaparHtml(whatsapp)}" style="display:inline-block;background:#16a34a;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">Falar com o comprador no WhatsApp</a>`
      : ""
  }</p>
<p style="margin:8px 0"><a href="${escaparHtml(painel)}" style="color:#7c3aed">Ver todos os meus pedidos</a></p>
<p style="margin:24px 0 0;font-size:12px;color:#9ca3af">LINKFORGE</p>
</div>`;

  const text = [
    "Você fez uma venda!",
    "O pagamento Pix foi confirmado. Entre em contato com o comprador para combinar a entrega.",
    "",
    ...linhas.map(([rotulo, texto]) => `${rotulo}: ${texto}`),
    "",
    whatsapp ? `WhatsApp do comprador: ${whatsapp}` : "",
    `Meus pedidos: ${painel}`,
  ]
    .filter((linha, i, todas) => linha !== "" || todas[i - 1] !== "")
    .join("\n");

  await enviarEmail({
    to: emailVendedor,
    subject: `Você vendeu: ${produto}`,
    html,
    text,
    idempotencyKey: `venda-paga-${pedido.id}`,
  });
}
