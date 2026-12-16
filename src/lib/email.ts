// Envio de e-mails pelo Resend usando a API REST (sem pacote extra).
// Segredos (somente servidor, nunca com prefixo NEXT_PUBLIC_):
//   RESEND_API_KEY  chave da API do Resend
//   EMAIL_FROM      remetente, ex.: LINKFORGE <vendas@seudominio.com.br>
// Se algum dos dois faltar, o envio é pulado e o resto do sistema segue normal.

type EnviarEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Evita e-mail duplicado se a mesma chamada se repetir (vale 24h no Resend). */
  idempotencyKey?: string;
};

export function escaparHtml(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function enviarEmail(input: EnviarEmailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    console.warn(
      "E-mail não enviado: configure RESEND_API_KEY e EMAIL_FROM no servidor.",
    );
    return false;
  }

  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(input.idempotencyKey
          ? { "Idempotency-Key": input.idempotencyKey }
          : {}),
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!resposta.ok) {
      const detalhe = (await resposta.text().catch(() => "")).slice(0, 300);
      console.error("Erro ao enviar e-mail (Resend):", resposta.status, detalhe);
      return false;
    }

    return true;
  } catch (error) {
    console.error(
      "Erro ao enviar e-mail (Resend):",
      error instanceof Error ? error.message : "desconhecido",
    );
    return false;
  }
}
