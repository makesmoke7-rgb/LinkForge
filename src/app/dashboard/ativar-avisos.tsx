"use client";

import { useEffect, useState } from "react";
import { base64urlParaBytes } from "@/lib/base64url";
import {
  enviarPushTeste,
  removerInscricaoPush,
  salvarInscricaoPush,
} from "./push-actions";

type Estado =
  | "carregando"
  | "ativo"
  | "inativo"
  | "bloqueado"
  | "instalar-ios"
  | "nao-suportado";

function ehIos() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function instalado() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export default function AtivarAvisos({
  vapidPublicKey,
}: {
  vapidPublicKey: string;
}) {
  const [estado, setEstado] = useState<Estado>("carregando");
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    if (!vapidPublicKey) return;

    let cancelado = false;

    async function verificar() {
      const suportado =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;

      if (!suportado) {
        if (!cancelado) {
          setEstado(ehIos() && !instalado() ? "instalar-ios" : "nao-suportado");
        }
        return;
      }

      if (Notification.permission === "denied") {
        if (!cancelado) setEstado("bloqueado");
        return;
      }

      try {
        const registro = await navigator.serviceWorker.register("/sw.js");
        const inscricao = await registro.pushManager.getSubscription();

        if (!cancelado) {
          setEstado(
            inscricao && Notification.permission === "granted"
              ? "ativo"
              : "inativo"
          );
        }
      } catch (erro) {
        console.error("Erro ao preparar os avisos:", erro);
        if (!cancelado) setEstado("nao-suportado");
      }
    }

    verificar();

    return () => {
      cancelado = true;
    };
  }, [vapidPublicKey]);

  if (!vapidPublicKey || estado === "carregando") return null;

  async function ativar() {
    setOcupado(true);
    setMensagem("");

    try {
      const permissao = await Notification.requestPermission();

      if (permissao !== "granted") {
        setEstado(permissao === "denied" ? "bloqueado" : "inativo");
        return;
      }

      const registro = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const inscricao =
        (await registro.pushManager.getSubscription()) ??
        (await registro.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64urlParaBytes(
            vapidPublicKey
          ) as unknown as BufferSource,
        }));

      const dados = inscricao.toJSON();

      const resposta = await salvarInscricaoPush({
        endpoint: dados.endpoint ?? "",
        p256dh: dados.keys?.p256dh ?? "",
        auth: dados.keys?.auth ?? "",
      });

      if (!resposta.ok) {
        await inscricao.unsubscribe();
        setMensagem(resposta.mensagem || "Não foi possível ativar os avisos.");
        return;
      }

      setEstado("ativo");
      setMensagem("Avisos ativados neste aparelho!");
    } catch (erro) {
      console.error("Erro ao ativar os avisos:", erro);
      setMensagem("Não foi possível ativar os avisos neste aparelho.");
    } finally {
      setOcupado(false);
    }
  }

  async function desativar() {
    setOcupado(true);
    setMensagem("");

    try {
      const registro = await navigator.serviceWorker.getRegistration("/sw.js");
      const inscricao = await registro?.pushManager.getSubscription();

      if (inscricao) {
        await removerInscricaoPush(inscricao.endpoint);
        await inscricao.unsubscribe();
      }

      setEstado("inativo");
      setMensagem("Avisos desativados neste aparelho.");
    } catch (erro) {
      console.error("Erro ao desativar os avisos:", erro);
      setMensagem("Não foi possível desativar os avisos.");
    } finally {
      setOcupado(false);
    }
  }

  async function testar() {
    setOcupado(true);
    setMensagem("");

    try {
      const resposta = await enviarPushTeste();
      setMensagem(
        resposta.ok
          ? "Teste enviado! A notificação deve aparecer em instantes."
          : resposta.mensagem || "Não foi possível enviar o teste."
      );
    } catch {
      setMensagem("Não foi possível enviar o teste.");
    } finally {
      setOcupado(false);
    }
  }

  const botao =
    "rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50";

  return (
    <div className="dash-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">
            Avisos de venda no celular
          </p>

          <p className="mt-1 text-xs leading-5 text-white/55">
            {estado === "ativo" &&
              "Ativado neste aparelho. Você será avisado assim que um Pix for confirmado."}
            {estado === "inativo" &&
              "Receba uma notificação assim que um Pix for confirmado, mesmo com o site fechado."}
            {estado === "bloqueado" &&
              "As notificações estão bloqueadas neste navegador. Libere nas configurações do site e volte aqui."}
            {estado === "instalar-ios" &&
              "No iPhone, toque em Compartilhar, depois em Adicionar à Tela de Início. Abra o LINKFORGE por lá e ative os avisos."}
            {estado === "nao-suportado" &&
              "Este navegador não permite avisos. Use o painel para acompanhar as vendas."}
          </p>

          {mensagem && (
            <p className="mt-2 text-xs font-medium text-violet-200">
              {mensagem}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {estado === "inativo" && (
            <button
              type="button"
              onClick={ativar}
              disabled={ocupado}
              className={`${botao} bg-violet-500/25 text-violet-100 hover:bg-violet-500/35`}
            >
              {ocupado ? "Ativando..." : "Ativar avisos"}
            </button>
          )}

          {estado === "ativo" && (
            <>
              <button
                type="button"
                onClick={testar}
                disabled={ocupado}
                className={`${botao} bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30`}
              >
                Enviar teste
              </button>
              <button
                type="button"
                onClick={desativar}
                disabled={ocupado}
                className={`${botao} border border-white/10 text-white/60 hover:bg-white/5`}
              >
                Desativar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
