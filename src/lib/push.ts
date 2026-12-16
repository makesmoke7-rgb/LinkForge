// Notificações push (Web Push) feitas só com Web Crypto, sem pacote extra.
//   - Criptografia da mensagem: RFC 8291 (aes128gcm, RFC 8188)
//   - Identificação do servidor: VAPID (RFC 8292)
// Segredos (somente servidor):
//   VAPID_PUBLIC_KEY   chave pública (65 bytes em base64url)
//   VAPID_PRIVATE_KEY  chave privada (32 bytes em base64url)
//   VAPID_SUBJECT      opcional: mailto: ou https: de contato
// Sem as chaves, o envio é apenas pulado.

import type { createAdminClient } from "@/lib/supabase/admin";
import { base64urlParaBytes, bytesParaBase64url } from "@/lib/base64url";

type Admin = ReturnType<typeof createAdminClient>;

export type InscricaoPush = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type ResultadoPush = "enviado" | "expirada" | "erro";

const texto = new TextEncoder();

// Em TypeScript recente, Uint8Array não é aceito direto como BufferSource.
const buf = (bytes: Uint8Array) => bytes as unknown as BufferSource;

function juntar(...partes: Uint8Array[]): Uint8Array {
  const total = partes.reduce((soma, parte) => soma + parte.length, 0);
  const saida = new Uint8Array(total);
  let posicao = 0;

  for (const parte of partes) {
    saida.set(parte, posicao);
    posicao += parte.length;
  }

  return saida;
}

// Só aceitamos endereços dos serviços de push dos navegadores conhecidos.
const HOSTS_PUSH = [
  "googleapis.com",
  "push.services.mozilla.com",
  "notify.windows.com",
  "push.apple.com",
];

export function enderecoPushValido(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);

    if (url.protocol !== "https:") return false;

    return HOSTS_PUSH.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    );
  } catch {
    return false;
  }
}

export function pushConfigurado(): boolean {
  return !!process.env.VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY;
}

async function hkdf(
  salt: Uint8Array,
  material: Uint8Array,
  info: Uint8Array,
  tamanho: number,
): Promise<Uint8Array> {
  const chave = await crypto.subtle.importKey(
    "raw",
    buf(material),
    "HKDF",
    false,
    ["deriveBits"],
  );

  const bits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt: buf(salt), info: buf(info) },
    chave,
    tamanho * 8,
  );

  return new Uint8Array(bits);
}

/**
 * Criptografa a mensagem para uma inscrição (RFC 8291).
 * Os parâmetros opcionais existem só para teste.
 */
export async function criptografarPayload(
  payload: Uint8Array,
  p256dh: string,
  authSecret: string,
  teste?: { salt?: Uint8Array; efemera?: CryptoKeyPair },
): Promise<Uint8Array> {
  if (payload.length > 3800) {
    throw new Error("Mensagem de push grande demais.");
  }

  const uaPublica = base64urlParaBytes(p256dh);
  const auth = base64urlParaBytes(authSecret);

  if (uaPublica.length !== 65 || uaPublica[0] !== 4 || auth.length !== 16) {
    throw new Error("Inscrição de push inválida.");
  }

  const salt = teste?.salt ?? crypto.getRandomValues(new Uint8Array(16));

  const efemera =
    teste?.efemera ??
    (await crypto.subtle.generateKey(
      { name: "ECDH", namedCurve: "P-256" },
      true,
      ["deriveBits"],
    ));

  const asPublica = new Uint8Array(
    await crypto.subtle.exportKey("raw", efemera.publicKey),
  );

  const uaChave = await crypto.subtle.importKey(
    "raw",
    buf(uaPublica),
    { name: "ECDH", namedCurve: "P-256" },
    false,
    [],
  );

  const segredoEcdh = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "ECDH", public: uaChave },
      efemera.privateKey,
      256,
    ),
  );

  const infoChave = juntar(
    texto.encode("WebPush: info\0"),
    uaPublica,
    asPublica,
  );

  const ikm = await hkdf(auth, segredoEcdh, infoChave, 32);

  const cek = await hkdf(
    salt,
    ikm,
    texto.encode("Content-Encoding: aes128gcm\0"),
    16,
  );

  const nonce = await hkdf(
    salt,
    ikm,
    texto.encode("Content-Encoding: nonce\0"),
    12,
  );

  // 0x02 marca o último (e único) bloco.
  const aberto = juntar(payload, new Uint8Array([2]));

  const chaveAes = await crypto.subtle.importKey(
    "raw",
    buf(cek),
    "AES-GCM",
    false,
    ["encrypt"],
  );

  const cifrado = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: buf(nonce) },
      chaveAes,
      buf(aberto),
    ),
  );

  // Cabeçalho: salt (16) + tamanho do bloco (4096) + tamanho do id (65) + id.
  return juntar(
    salt,
    new Uint8Array([0, 0, 16, 0]),
    new Uint8Array([asPublica.length]),
    asPublica,
    cifrado,
  );
}

function jsonBase64url(valor: unknown): string {
  return bytesParaBase64url(texto.encode(JSON.stringify(valor)));
}

/** Gera o JWT VAPID (ES256) para o servidor de push do endereço informado. */
export async function gerarJwtVapid(
  endpoint: string,
  chavePublica: string,
  chavePrivada: string,
  assunto: string,
): Promise<string> {
  const publica = base64urlParaBytes(chavePublica);

  if (publica.length !== 65 || publica[0] !== 4) {
    throw new Error("VAPID_PUBLIC_KEY inválida.");
  }

  const chave = await crypto.subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      x: bytesParaBase64url(publica.slice(1, 33)),
      y: bytesParaBase64url(publica.slice(33, 65)),
      d: chavePrivada,
      ext: true,
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );

  const entrada =
    jsonBase64url({ typ: "JWT", alg: "ES256" }) +
    "." +
    jsonBase64url({
      aud: new URL(endpoint).origin,
      exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
      sub: assunto,
    });

  const assinatura = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      chave,
      buf(texto.encode(entrada)),
    ),
  );

  return `${entrada}.${bytesParaBase64url(assinatura)}`;
}

/** Envia uma notificação para uma inscrição. Nunca lança erro. */
export async function enviarPush(
  inscricao: InscricaoPush,
  mensagem: Record<string, unknown>,
  opcoes: { topic?: string } = {},
): Promise<ResultadoPush> {
  const chavePublica = process.env.VAPID_PUBLIC_KEY;
  const chavePrivada = process.env.VAPID_PRIVATE_KEY;

  if (!chavePublica || !chavePrivada) {
    console.warn(
      "Push não enviado: configure VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY.",
    );
    return "erro";
  }

  if (!enderecoPushValido(inscricao.endpoint)) {
    console.error("Push: endereço de inscrição não permitido.");
    return "erro";
  }

  try {
    const assunto =
      process.env.VAPID_SUBJECT ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://linkforge.makesmoke7.workers.dev";

    const [corpo, jwt] = await Promise.all([
      criptografarPayload(
        texto.encode(JSON.stringify(mensagem)),
        inscricao.p256dh,
        inscricao.auth,
      ),
      gerarJwtVapid(inscricao.endpoint, chavePublica, chavePrivada, assunto),
    ]);

    const resposta = await fetch(inscricao.endpoint, {
      method: "POST",
      headers: {
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: "86400",
        Urgency: "high",
        ...(opcoes.topic ? { Topic: opcoes.topic } : {}),
        Authorization: `vapid t=${jwt}, k=${chavePublica}`,
      },
      body: buf(corpo),
      signal: AbortSignal.timeout(5000),
    });

    if (resposta.ok) return "enviado";

    // 404 e 410: a inscrição não existe mais (app desinstalado, permissão revogada).
    if (resposta.status === 404 || resposta.status === 410) return "expirada";

    console.error("Erro ao enviar push:", resposta.status);
    return "erro";
  } catch (error) {
    console.error(
      "Erro ao enviar push:",
      error instanceof Error ? error.message : "desconhecido",
    );
    return "erro";
  }
}

/**
 * Envia a notificação para todos os aparelhos do usuário e apaga os que
 * expiraram. Devolve quantos receberam.
 */
export async function enviarPushParaUsuario(
  admin: Admin,
  userId: string,
  mensagem: Record<string, unknown>,
  opcoes: { topic?: string } = {},
): Promise<number> {
  if (!pushConfigurado()) return 0;

  const { data: inscricoes, error } = await admin
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth")
    .eq("user_id", userId)
    .limit(10);

  if (error) {
    console.error("Erro ao buscar inscrições de push:", error.message);
    return 0;
  }

  let enviados = 0;
  const expiradas: string[] = [];

  await Promise.all(
    (inscricoes ?? []).map(
      async (item: {
        id: string;
        endpoint: string;
        p256dh: string;
        auth: string;
      }) => {
        const resultado = await enviarPush(item, mensagem, opcoes);

        if (resultado === "enviado") enviados += 1;
        if (resultado === "expirada") expiradas.push(item.id);
      },
    ),
  );

  if (expiradas.length > 0) {
    const { error: apagarError } = await admin
      .from("push_subscriptions")
      .delete()
      .in("id", expiradas);

    if (apagarError) {
      console.error("Erro ao apagar inscrições expiradas:", apagarError.message);
    }
  }

  return enviados;
}
