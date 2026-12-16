"use client";

import { useState, type ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { atualizarPagina } from "../../actions";
import ImageUploadEdit from "./image-upload-edit";

type LinkItem = {
  id: string;
  title: string;
  url: string;
};

type BlockType =
  | "heading"
  | "text"
  | "image"
  | "button"
  | "video"
  | "links"
  | "divider"
  | "spacer";

type Block = {
  id: string;
  type: BlockType;
  title?: string;
  content?: string;
  url?: string;
  image_url?: string;
  alignment?: "left" | "center" | "right";
  size?: "small" | "medium" | "large";
  button_style?: "rounded" | "square" | "pill";
  background_color?: string;
  text_color?: string;
  links?: LinkItem[];
};

type Pagina = {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  image_url: string | null;
  button_url: string | null;
  seller_whatsapp?: string | null;
  background_color: string | null;
  primary_color: string | null;
  button_style: string | null;
  template?: string | null;
  links?: LinkItem[] | null;
  blocks?: Block[] | null;
};

type Device = "mobile" | "tablet" | "desktop";
type Tab = "blocos" | "conteudo" | "design";

const tipos: {
  type: BlockType;
  nome: string;
  icon: string;
  descricao: string;
}[] = [
  { type: "heading", nome: "T\u00edtulo", icon: "T", descricao: "T\u00edtulo de destaque" },
  { type: "text", nome: "Texto", icon: "\u00b6", descricao: "Par\u00e1grafos e informa\u00e7\u00f5es" },
  { type: "image", nome: "Imagem", icon: "\u25a7", descricao: "Imagem personalizada" },
  { type: "button", nome: "Bot\u00e3o", icon: "\u2197", descricao: "Bot\u00e3o com link externo" },
  { type: "video", nome: "V\u00eddeo", icon: "\u25b6", descricao: "Link para v\u00eddeo" },
  { type: "links", nome: "Lista de links", icon: "\u2637", descricao: "V\u00e1rios links em sequ\u00eancia" },
  { type: "divider", nome: "Divisor", icon: "\u2014", descricao: "Separar se\u00e7\u00f5es" },
  { type: "spacer", nome: "Espa\u00e7amento", icon: "\u2195", descricao: "Criar espa\u00e7o entre blocos" },
];

const inputClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#10111a] px-3 py-3 text-sm text-white outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-500/10";

const labelClass = "block text-xs font-semibold text-white/65";

function novoBloco(type: BlockType): Block {
  const base: Block = {
    id: crypto.randomUUID(),
    type,
    alignment: "center",
    size: "medium",
    button_style: "rounded",
  };

  switch (type) {
    case "heading":
      return { ...base, content: "Novo t\u00edtulo" };
    case "text":
      return { ...base, content: "Escreva seu texto aqui." };
    case "image":
      return { ...base, image_url: "" };
    case "button":
      return { ...base, title: "Saiba mais", url: "https://" };
    case "video":
      return { ...base, url: "" };
    case "links":
      return {
        ...base,
        links: [
          { id: crypto.randomUUID(), title: "Meu link", url: "https://" },
        ],
      };
    case "divider":
    case "spacer":
      return base;
  }
}

function corValida(valor: string, fallback: string) {
  return /^#[0-9a-fA-F]{6}$/.test(valor) ? valor : fallback;
}

export default function EditorVisual({ pagina }: { pagina: Pagina }) {
  const [title, setTitle] = useState(pagina.title);
  const [description, setDescription] = useState(pagina.description || "");
  const [price, setPrice] = useState(pagina.price?.toString() || "");
  const [buttonUrl, setButtonUrl] = useState(
    pagina.template === "product" || !pagina.template
      ? ""
      : pagina.button_url || ""
  );
  const [sellerWhatsapp, setSellerWhatsapp] = useState(
    pagina.seller_whatsapp || ""
  );
  const [imageUrl, setImageUrl] = useState(pagina.image_url || "");
  const [links, setLinks] = useState<LinkItem[]>(pagina.links || []);
  const [backgroundColor, setBackgroundColor] = useState(
    corValida(pagina.background_color || "", "#08090d")
  );
  const [primaryColor, setPrimaryColor] = useState(
    corValida(pagina.primary_color || "", "#9333ea")
  );
  const [buttonStyle, setButtonStyle] = useState(
    pagina.button_style || "rounded"
  );
  const [device, setDevice] = useState<Device>("mobile");
  const [aba, setAba] = useState<Tab>("blocos");
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<Block[]>(pagina.blocks || []);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);
  const [blockUploadMessage, setBlockUploadMessage] = useState("");

  const template = pagina.template || "product";

  const buttonRadius =
    buttonStyle === "pill"
      ? "999px"
      : buttonStyle === "square"
        ? "5px"
        : "14px";

  const previewWidth = {
    mobile: "min(375px, 100%)",
    tablet: "min(768px, 100%)",
    desktop: "min(1024px, 100%)",
  }[device];

  const primeiroLink =
    template === "product" ? "" : links[0]?.url || buttonUrl;

  const formattedPrice =
    price && Number.isFinite(Number(price))
      ? Number(price).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      : "";

  const blocoSelecionado = blocks.find(
    (block) => block.id === selectedBlock
  );

  async function handleBlockImageUpload(
    blockId: string,
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setBlockUploadMessage("Selecione um arquivo de imagem v\u00e1lido.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setBlockUploadMessage("A imagem deve ter no m\u00e1ximo 5 MB.");
      event.target.value = "";
      return;
    }

    setUploadingBlockId(blockId);
    setBlockUploadMessage("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Sua sess\u00e3o expirou. Fa\u00e7a login novamente.");
      }

      const extensionFromName = file.name.split(".").pop()?.toLowerCase() || "";
      const safeExtension = /^[a-z0-9]{2,5}$/.test(extensionFromName)
        ? extensionFromName
        : file.type === "image/png"
          ? "png"
          : file.type === "image/webp"
            ? "webp"
            : file.type === "image/gif"
              ? "gif"
              : "jpg";

      const path = `${user.id}/blocks/${crypto.randomUUID()}.${safeExtension}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(path, file, {
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);

      atualizarBloco(blockId, { image_url: data.publicUrl });
      setBlockUploadMessage("Imagem enviada e adicionada ao bloco!");
    } catch (error) {
      setBlockUploadMessage(
        error instanceof Error ? error.message : "Erro ao enviar imagem."
      );
    } finally {
      setUploadingBlockId(null);
      event.target.value = "";
    }
  }

  function adicionarBloco(type: BlockType) {
    if (blocks.length >= 50) return;
    const bloco = novoBloco(type);
    setBlocks((current) => [...current, bloco]);
    setSelectedBlock(bloco.id);
  }

  function atualizarBloco(id: string, changes: Partial<Block>) {
    setBlocks((current) =>
      current.map((block) =>
        block.id === id ? { ...block, ...changes } : block
      )
    );
  }

  function excluirBloco(id: string) {
    setBlocks((current) => current.filter((block) => block.id !== id));
    if (selectedBlock === id) setSelectedBlock(null);
  }

  function moverBloco(id: string, direction: -1 | 1) {
    setBlocks((current) => {
      const index = current.findIndex((block) => block.id === id);
      const next = index + direction;

      if (index < 0 || next < 0 || next >= current.length) {
        return current;
      }

      const result = [...current];
      [result[index], result[next]] = [result[next], result[index]];
      return result;
    });
  }

  function atualizarLink(
    id: string,
    campo: "title" | "url",
    valor: string
  ) {
    setLinks((current) =>
      current.map((link) =>
        link.id === id ? { ...link, [campo]: valor } : link
      )
    );
  }

  function selecionarConteudo() {
    setAba("conteudo");
    setSelectedBlock(null);
  }

  function selecionarBloco(id: string) {
    setSelectedBlock(id);
    setAba("blocos");
    setBlockUploadMessage("");
  }

  function renderBloco(block: Block) {
    const alignment = block.alignment || "center";
    const size = block.size || "medium";

    const headingSize =
      size === "large"
        ? "text-4xl"
        : size === "small"
          ? "text-xl"
          : "text-2xl";

    const justify =
      alignment === "left"
        ? "justify-start"
        : alignment === "right"
          ? "justify-end"
          : "justify-center";

    if (block.type === "heading") {
      return (
        <h2
          className={`${headingSize} break-words font-black`}
          style={{
            color: block.text_color || "#ffffff",
            textAlign: alignment,
          }}
        >
          {block.content || "Seu t\u00edtulo"}
        </h2>
      );
    }

    if (block.type === "text") {
      return (
        <p
          className="whitespace-pre-wrap break-words text-sm leading-7"
          style={{
            color: block.text_color || "#d1d5db",
            textAlign: alignment,
          }}
        >
          {block.content || "Seu texto aparecer\u00e1 aqui."}
        </p>
      );
    }

    if (block.type === "image") {
      return block.image_url ? (
        <div className={`flex ${justify}`}>
          <img
            src={block.image_url}
            alt={block.title || "Imagem"}
            className="max-h-[500px] max-w-full rounded-2xl object-cover"
          />
        </div>
      ) : (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-white/20 text-sm text-white/35">
          Adicione uma imagem
        </div>
      );
    }

    if (block.type === "button") {
      return (
        <div className={`flex ${justify}`}>
          <div
            className="w-full max-w-md px-5 py-4 text-center font-bold text-white shadow-lg"
            style={{
              backgroundColor: block.background_color || primaryColor,
              color: block.text_color || "#ffffff",
              borderRadius:
                block.button_style === "pill"
                  ? "999px"
                  : block.button_style === "square"
                    ? "5px"
                    : buttonRadius,
            }}
          >
            {block.title || "Seu bot\u00e3o"}
          </div>
        </div>
      );
    }

    if (block.type === "video") {
      return (
        <div className="rounded-xl border border-white/10 bg-black/30 p-6 text-center">
          <span className="text-3xl text-purple-300">&#x25B6;</span>
          <p className="mt-2 text-sm text-white/60">
            {block.url ? "V\u00eddeo configurado" : "Adicione o endere\u00e7o do v\u00eddeo"}
          </p>
        </div>
      );
    }

    if (block.type === "links") {
      return (
        <div className="space-y-3">
          {(block.links || []).map((link) => (
            <div
              key={link.id}
              className="rounded-xl px-4 py-4 text-center text-sm font-bold text-white"
              style={{
                backgroundColor: block.background_color || primaryColor,
                color: block.text_color || "#ffffff",
                borderRadius: buttonRadius,
              }}
            >
              {link.title || "Novo link"}
            </div>
          ))}
        </div>
      );
    }

    if (block.type === "divider") {
      return (
        <div
          className="h-px w-full"
          style={{
            backgroundColor:
              block.background_color || `${primaryColor}66`,
          }}
        />
      );
    }

    if (block.type === "spacer") {
      return (
        <div
          style={{
            height:
              size === "large" ? 100 : size === "small" ? 24 : 55,
          }}
        />
      );
    }

    return null;
  }

  return (
    <div className="relative mt-6 overflow-hidden rounded-3xl border border-purple-500/20 bg-[#090a10] text-white shadow-[0_20px_80px_rgba(0,0,0,0.45)] sm:mt-8">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 0% 15%, rgba(126,34,206,0.10), transparent 40%), radial-gradient(circle at 100% 85%, rgba(162,28,175,0.10), transparent 40%)",
        }}
      />

      <header className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#10111a]/95 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-purple-400/30 bg-gradient-to-br from-purple-500/30 to-fuchsia-500/10 text-xl font-black text-purple-200 shadow-[0_0_25px_rgba(147,51,234,0.2)]">
            L
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-black tracking-[0.12em]">
              LINKFORGE <span className="text-purple-400">STUDIO</span>
            </p>
            <p className="mt-1 text-[10px] text-white/40">
              CONSTRUTOR VISUAL
            </p>
          </div>
        </div>

        <div className="hidden min-w-0 flex-1 text-center md:block">
          <p className="truncate text-sm font-semibold text-white/80">
            {title}
          </p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-400">
            &#x25CF; Editor ativo
          </p>
        </div>

        <button
          type="submit"
          form="editor-form"
          className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-3 text-xs font-black shadow-[0_5px_25px_rgba(147,51,234,0.25)] transition hover:brightness-110 active:scale-[0.98] sm:px-6 sm:text-sm"
        >
          Salvar p&#xE1;gina
        </button>
      </header>

      <form id="editor-form" action={atualizarPagina}>
        <input type="hidden" name="id" value={pagina.id} />
        <input type="hidden" name="title" value={title} />
        <input type="hidden" name="description" value={description} />
        <input type="hidden" name="price" value={price} />
        <input type="hidden" name="button_url" value={primeiroLink} />
        <input type="hidden" name="seller_whatsapp" value={sellerWhatsapp} />
        <input type="hidden" name="image_url" value={imageUrl} />
        <input type="hidden" name="background_color" value={backgroundColor} />
        <input type="hidden" name="primary_color" value={primaryColor} />
        <input type="hidden" name="button_style" value={buttonStyle} />
        <input type="hidden" name="blocks" value={JSON.stringify(blocks)} />

        {template === "links" && (
          <input type="hidden" name="links" value={JSON.stringify(links)} />
        )}

        <div className="relative grid min-h-[850px] lg:grid-cols-[370px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
          <aside className="min-w-0 border-b border-white/10 bg-[#10111a]/90 lg:border-b-0 lg:border-r">
            <div className="grid grid-cols-3 gap-2 border-b border-white/10 p-3 sm:p-4">
              {[
                { id: "blocos", label: "Elementos", icon: "\u25a6" },
                { id: "conteudo", label: "Conte\u00fado", icon: "\u25c8" },
                { id: "design", label: "Design", icon: "\u25c9" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAba(item.id as Tab)}
                  className={`rounded-xl px-2 py-3 text-xs font-bold transition ${
                    aba === item.id
                      ? "border border-purple-400/30 bg-purple-500/15 text-purple-200 shadow-[0_0_20px_rgba(147,51,234,0.1)]"
                      : "border border-transparent text-white/40 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="mr-1">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>

            <div className="space-y-5 p-4 sm:p-5">
              {aba === "blocos" && (
                <>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.25em] text-purple-400">
                      CONSTRUTOR
                    </p>
                    <h2 className="mt-2 text-xl font-black tracking-tight">
                      Elementos da p&#xE1;gina
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-white/40">
                      Adicione componentes e personalize cada detalhe.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {tipos.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => adicionarBloco(item.type)}
                        disabled={blocks.length >= 50}
                        className="group rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#1a1b28] to-[#11121b] p-3 text-left transition hover:-translate-y-0.5 hover:border-purple-400/40 hover:shadow-[0_8px_25px_rgba(147,51,234,0.12)] disabled:opacity-40"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/15 bg-purple-500/10 text-lg font-black text-purple-300 transition group-hover:bg-purple-500/20">
                          {item.icon}
                        </span>
                        <span className="mt-3 block text-xs font-bold">
                          {item.nome}
                        </span>
                        <span className="mt-1 block text-[10px] leading-4 text-white/35">
                          {item.descricao}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/[0.08] to-transparent p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-200">
                        Estrutura da p&#xE1;gina
                      </span>
                      <span className="rounded-lg bg-purple-500/15 px-2 py-1 text-[10px] font-bold text-purple-300">
                        {blocks.length}/50
                      </span>
                    </div>

                    {blocks.length === 0 ? (
                      <div className="py-6 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 text-xl text-purple-300">
                          +
                        </div>
                        <p className="mt-3 text-xs text-white/45">
                          Sua p&#xE1;gina est&#xE1; pronta para receber elementos.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {blocks.map((block, index) => {
                          const item = tipos.find(
                            (t) => t.type === block.type
                          );

                          return (
                            <div
                              key={block.id}
                              className={`flex min-w-0 items-center gap-1.5 rounded-xl border p-2 transition ${
                                selectedBlock === block.id
                                  ? "border-purple-400/50 bg-purple-500/10"
                                  : "border-white/[0.06] bg-black/20"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => selecionarBloco(block.id)}
                                className="min-w-0 flex-1 px-1 text-left"
                              >
                                <span className="block text-[9px] text-white/35">
                                  {String(index + 1).padStart(2, "0")} &#xB7; {item?.nome}
                                </span>
                                <span className="mt-1 block truncate text-xs font-semibold text-white/85">
                                  {block.content ||
                                    block.title ||
                                    item?.descricao}
                                </span>
                              </button>

                              <button
                                type="button"
                                aria-label="Mover para cima"
                                onClick={() => moverBloco(block.id, -1)}
                                disabled={index === 0}
                                className="rounded-lg px-2 py-2 text-xs text-white/50 transition hover:bg-white/10 disabled:opacity-20"
                              >
                                &#x2191;
                              </button>
                              <button
                                type="button"
                                aria-label="Mover para baixo"
                                onClick={() => moverBloco(block.id, 1)}
                                disabled={index === blocks.length - 1}
                                className="rounded-lg px-2 py-2 text-xs text-white/50 transition hover:bg-white/10 disabled:opacity-20"
                              >
                                &#x2193;
                              </button>
                              <button
                                type="button"
                                aria-label="Excluir bloco"
                                onClick={() => excluirBloco(block.id)}
                                className="rounded-lg px-2 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                              >
                                &#xD7;
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {blocoSelecionado && (
                    <div className="space-y-4 rounded-2xl border border-purple-400/25 bg-gradient-to-br from-[#1b1727] to-[#11121b] p-4 shadow-[0_10px_35px_rgba(0,0,0,0.2)]">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-purple-400">
                            PERSONALIZA&#xC7;&#xC3;O
                          </p>
                          <h3 className="mt-1 text-sm font-black">
                            {tipos.find(
                              (t) => t.type === blocoSelecionado.type
                            )?.nome}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedBlock(null)}
                          className="rounded-lg px-3 py-2 text-xs text-white/45 hover:bg-white/10"
                        >
                          Fechar
                        </button>
                      </div>

                      {(blocoSelecionado.type === "heading" ||
                        blocoSelecionado.type === "text") && (
                        <label className={labelClass}>
                          {blocoSelecionado.type === "heading"
                            ? "T\u00edtulo"
                            : "Texto"}
                          <textarea
                            rows={
                              blocoSelecionado.type === "heading" ? 2 : 5
                            }
                            maxLength={5000}
                            value={blocoSelecionado.content || ""}
                            onChange={(e) =>
                              atualizarBloco(blocoSelecionado.id, {
                                content: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </label>
                      )}

                      {blocoSelecionado.type === "button" && (
                        <>
                          <label className={labelClass}>
                            Texto do bot&#xE3;o
                            <input
                              value={blocoSelecionado.title || ""}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  title: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </label>
                          <label className={labelClass}>
                            Endere&#xE7;o do bot&#xE3;o
                            <input
                              type="url"
                              value={blocoSelecionado.url || ""}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  url: e.target.value,
                                })
                              }
                              className={inputClass}
                              placeholder="https://..."
                            />
                          </label>
                        </>
                      )}

                      {blocoSelecionado.type === "image" && (
                        <div className="space-y-3">
                          <div>
                            <label className={labelClass}>
                              Enviar imagem da galeria
                            </label>
                            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-purple-400/40 bg-purple-500/[0.07] px-4 py-5 text-center transition hover:border-purple-300 hover:bg-purple-500/10">
                              <span className="text-2xl text-purple-300">&#xFF0B;</span>
                              <span className="mt-2 text-xs font-bold text-white">
                                {uploadingBlockId === blocoSelecionado.id
                                  ? "Enviando imagem..."
                                  : "Escolher imagem"}
                              </span>
                              <span className="mt-1 text-[10px] text-white/40">
                                JPG, PNG, WEBP ou GIF &#xB7; at&#xE9; 5 MB
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                disabled={uploadingBlockId !== null}
                                onChange={(event) =>
                                  handleBlockImageUpload(
                                    blocoSelecionado.id,
                                    event
                                  )
                                }
                              />
                            </label>
                          </div>

                          {blockUploadMessage && (
                            <p
                              className={`text-xs ${
                                blockUploadMessage.includes("enviada")
                                  ? "text-emerald-400"
                                  : "text-amber-300"
                              }`}
                            >
                              {blockUploadMessage}
                            </p>
                          )}

                          {blocoSelecionado.image_url && (
                            <div className="overflow-hidden rounded-xl border border-white/10 bg-black/20 p-2">
                              <img
                                src={blocoSelecionado.image_url}
                                alt="Pr&#xE9;via da imagem do bloco"
                                className="max-h-40 w-full rounded-lg object-contain"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  atualizarBloco(blocoSelecionado.id, {
                                    image_url: "",
                                  })
                                }
                                className="mt-2 text-xs font-semibold text-red-400"
                              >
                                Remover imagem
                              </button>
                            </div>
                          )}

                          <label className={labelClass}>
                            Ou cole o endere&#xE7;o da imagem
                            <input
                              type="url"
                              value={blocoSelecionado.image_url || ""}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  image_url: e.target.value,
                                })
                              }
                              className={inputClass}
                              placeholder="https://..."
                            />
                          </label>
                        </div>
                      )}

                      {blocoSelecionado.type === "video" && (
                        <label className={labelClass}>
                          Link do v&#xED;deo
                          <input
                            type="url"
                            value={blocoSelecionado.url || ""}
                            onChange={(e) =>
                              atualizarBloco(blocoSelecionado.id, {
                                url: e.target.value,
                              })
                            }
                            className={inputClass}
                            placeholder="https://..."
                          />
                        </label>
                      )}

                      {blocoSelecionado.type === "links" && (
                        <div className="space-y-3">
                          {(blocoSelecionado.links || []).map((link) => (
                            <div
                              key={link.id}
                              className="rounded-xl border border-white/10 bg-black/20 p-3"
                            >
                              <input
                                value={link.title}
                                onChange={(e) =>
                                  atualizarBloco(blocoSelecionado.id, {
                                    links: blocoSelecionado.links?.map(
                                      (item) =>
                                        item.id === link.id
                                          ? {
                                              ...item,
                                              title: e.target.value,
                                            }
                                          : item
                                    ),
                                  })
                                }
                                className={inputClass}
                                placeholder="Nome do link"
                              />
                              <input
                                type="url"
                                value={link.url}
                                onChange={(e) =>
                                  atualizarBloco(blocoSelecionado.id, {
                                    links: blocoSelecionado.links?.map(
                                      (item) =>
                                        item.id === link.id
                                          ? {
                                              ...item,
                                              url: e.target.value,
                                            }
                                          : item
                                    ),
                                  })
                                }
                                className={inputClass}
                                placeholder="https://..."
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  atualizarBloco(blocoSelecionado.id, {
                                    links: blocoSelecionado.links?.filter(
                                      (item) => item.id !== link.id
                                    ),
                                  })
                                }
                                className="mt-3 text-xs font-semibold text-red-400"
                              >
                                Remover link
                              </button>
                            </div>
                          ))}

                          <button
                            type="button"
                            disabled={
                              (blocoSelecionado.links || []).length >= 30
                            }
                            onClick={() =>
                              atualizarBloco(blocoSelecionado.id, {
                                links: [
                                  ...(blocoSelecionado.links || []),
                                  {
                                    id: crypto.randomUUID(),
                                    title: "Novo link",
                                    url: "https://",
                                  },
                                ],
                              })
                            }
                            className="w-full rounded-xl border border-dashed border-purple-400/40 p-3 text-xs font-bold text-purple-300 transition hover:bg-purple-500/10 disabled:opacity-40"
                          >
                            + Adicionar link
                          </button>
                        </div>
                      )}

                      {!["divider", "spacer"].includes(
                        blocoSelecionado.type
                      ) && (
                        <>
                          <label className={labelClass}>
                            Alinhamento
                            <select
                              value={blocoSelecionado.alignment || "center"}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  alignment: e.target.value as Block["alignment"],
                                })
                              }
                              className={inputClass}
                            >
                              <option value="left">Esquerda</option>
                              <option value="center">Centro</option>
                              <option value="right">Direita</option>
                            </select>
                          </label>

                          <label className={labelClass}>
                            Tamanho
                            <select
                              value={blocoSelecionado.size || "medium"}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  size: e.target.value as Block["size"],
                                })
                              }
                              className={inputClass}
                            >
                              <option value="small">Pequeno</option>
                              <option value="medium">M&#xE9;dio</option>
                              <option value="large">Grande</option>
                            </select>
                          </label>

                          {blocoSelecionado.type === "button" && (
                            <label className={labelClass}>
                              Formato do bot&#xE3;o
                              <select
                                value={
                                  blocoSelecionado.button_style || "rounded"
                                }
                                onChange={(e) =>
                                  atualizarBloco(blocoSelecionado.id, {
                                    button_style: e.target.value as Block["button_style"],
                                  })
                                }
                                className={inputClass}
                              >
                                <option value="rounded">Arredondado</option>
                                <option value="square">Quadrado</option>
                                <option value="pill">P&#xED;lula</option>
                              </select>
                            </label>
                          )}

                          <div className="grid grid-cols-2 gap-3">
                            <label className={labelClass}>
                              Cor do texto
                              <input
                                type="color"
                                value={corValida(
                                  blocoSelecionado.text_color || "",
                                  "#ffffff"
                                )}
                                onChange={(e) =>
                                  atualizarBloco(blocoSelecionado.id, {
                                    text_color: e.target.value,
                                  })
                                }
                                className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#10111a] p-1"
                              />
                            </label>
                            <label className={labelClass}>
                              Cor de fundo
                              <input
                                type="color"
                                value={corValida(
                                  blocoSelecionado.background_color || "",
                                  primaryColor
                                )}
                                onChange={(e) =>
                                  atualizarBloco(blocoSelecionado.id, {
                                    background_color: e.target.value,
                                  })
                                }
                                className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#10111a] p-1"
                              />
                            </label>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}

              {aba === "conteudo" && (
                <>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.25em] text-purple-400">
                      INFORMA&#xC7;&#xD5;ES
                    </p>
                    <h2 className="mt-2 text-xl font-black">
                      Conte&#xFA;do da p&#xE1;gina
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-white/40">
                      Edite os elementos principais da sua p&#xE1;gina.
                    </p>
                  </div>

                  <label className={labelClass}>
                    Nome da p&#xE1;gina
                    <input
                      required
                      maxLength={100}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    Descri&#xE7;&#xE3;o
                    <textarea
                      rows={5}
                      maxLength={2000}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className={inputClass}
                    />
                  </label>

                  {(template === "product" || template === "services") && (
                    <label className={labelClass}>
                      Pre&#xE7;o ou valor
                      <input
                        type="number"
                        required={template === "product"}
                        min={template === "product" ? "5" : "0"}
                        max={template === "product" ? "10000" : undefined}
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className={inputClass}
                        placeholder={template === "product" ? "A partir de 5,00" : "49.90"}
                      />
                      {template === "product" && (
                        <span className="mt-1 block text-[10px] leading-5 text-white/40">
                          O pagamento &#xE9; feito pelo checkout Pix do LINKFORGE.
                        </span>
                      )}
                    </label>
                  )}

                  {template === "product" && (
                    <label className={labelClass}>
                      WhatsApp do vendedor *
                      <input
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        maxLength={20}
                        value={sellerWhatsapp}
                        onChange={(e) => setSellerWhatsapp(e.target.value)}
                        className={inputClass}
                        placeholder="(62) 99999-9999"
                      />
                      <span className="mt-1 block text-[10px] leading-5 text-white/40">
                        O comprador poder&#xE1; falar com voc&#xEA; somente ap&#xF3;s a confirma&#xE7;&#xE3;o do pagamento.
                      </span>
                    </label>
                  )}

                  <div className="rounded-2xl border border-white/10 bg-[#151620] p-3">
                    <p className={labelClass}>Imagem principal</p>
                    <div className="mt-3">
                      <ImageUploadEdit
                        initialImageUrl={pagina.image_url || ""}
                        onImageChange={setImageUrl}
                      />
                    </div>
                  </div>

                  {template === "links" ? (
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-bold">Seus links principais</p>
                        <p className="mt-1 text-xs text-white/40">
                          Gerencie os links da sua p&#xE1;gina.
                        </p>
                      </div>

                      {links.map((link) => (
                        <div
                          key={link.id}
                          className="rounded-xl border border-white/10 bg-[#151620] p-3"
                        >
                          <input
                            value={link.title}
                            onChange={(e) =>
                              atualizarLink(
                                link.id,
                                "title",
                                e.target.value
                              )
                            }
                            className={inputClass}
                            placeholder="Nome do link"
                          />
                          <input
                            type="url"
                            value={link.url}
                            onChange={(e) =>
                              atualizarLink(
                                link.id,
                                "url",
                                e.target.value
                              )
                            }
                            className={inputClass}
                            placeholder="https://..."
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setLinks((current) =>
                                current.filter((item) => item.id !== link.id)
                              )
                            }
                            className="mt-3 text-xs font-semibold text-red-400"
                          >
                            Excluir link
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        disabled={links.length >= 30}
                        onClick={() =>
                          setLinks((current) => [
                            ...current,
                            {
                              id: crypto.randomUUID(),
                              title: "",
                              url: "",
                            },
                          ])
                        }
                        className="w-full rounded-xl border border-dashed border-purple-400/40 p-3 text-sm font-bold text-purple-300 transition hover:bg-purple-500/10 disabled:opacity-40"
                      >
                        + Adicionar link
                      </button>
                    </div>
                  ) : template === "product" ? null : (
                    <label className={labelClass}>
                      Link principal
                      <input
                        type="url"
                        value={buttonUrl}
                        onChange={(e) => setButtonUrl(e.target.value)}
                        className={inputClass}
                        placeholder="https://..."
                      />
                    </label>
                  )}
                </>
              )}

              {aba === "design" && (
                <>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.25em] text-purple-400">
                      IDENTIDADE VISUAL
                    </p>
                    <h2 className="mt-2 text-xl font-black">
                      Design da p&#xE1;gina
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-white/40">
                      Personalize as cores e o estilo da sua p&#xE1;gina.
                    </p>
                  </div>

                  <label className={labelClass}>
                    Cor de fundo
                    <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#151620] p-3">
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-11 w-12 cursor-pointer rounded-lg bg-transparent"
                      />
                      <span className="text-sm font-semibold">
                        {backgroundColor.toUpperCase()}
                      </span>
                    </div>
                  </label>

                  <label className={labelClass}>
                    Cor principal
                    <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#151620] p-3">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-11 w-12 cursor-pointer rounded-lg bg-transparent"
                      />
                      <span className="text-sm font-semibold">
                        {primaryColor.toUpperCase()}
                      </span>
                    </div>
                  </label>

                  <label className={labelClass}>
                    Formato dos bot&#xF5;es
                    <select
                      value={buttonStyle}
                      onChange={(e) => setButtonStyle(e.target.value)}
                      className={inputClass}
                    >
                      <option value="rounded">Arredondado</option>
                      <option value="square">Quadrado</option>
                      <option value="pill">P&#xED;lula</option>
                    </select>
                  </label>

                  <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-transparent p-4">
                    <p className="text-sm font-bold text-purple-200">
                      Pr&#xE9;via das cores
                    </p>
                    <div
                      className="mt-4 rounded-xl border border-white/10 p-4"
                      style={{ backgroundColor }}
                    >
                      <p className="text-sm font-bold text-white">
                        Sua identidade visual
                      </p>
                      <div
                        className="mt-4 rounded-xl px-4 py-3 text-center text-xs font-bold text-white"
                        style={{
                          backgroundColor: primaryColor,
                          borderRadius: buttonRadius,
                        }}
                      >
                        Exemplo de bot&#xE3;o
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="border-t border-white/10 pt-4">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-4 text-sm font-black shadow-[0_5px_25px_rgba(147,51,234,0.2)] transition hover:brightness-110 active:scale-[0.99]"
                >
                  Salvar altera&#xE7;&#xF5;es
                </button>
                <p className="mt-3 text-center text-[9px] text-white/30">
                  LINKFORGE STUDIO &#xB7; SALVAMENTO SEGURO
                </p>
              </div>
            </div>
          </aside>

          <section className="flex min-w-0 flex-col bg-[#090a10]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d0e16]/80 px-4 py-4 sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                  <p className="text-sm font-bold">Pr&#xE9;via ao vivo</p>
                </div>
                <p className="mt-1 text-[10px] text-white/35">
                  Selecione um elemento para editar.
                </p>
              </div>

              <div className="flex gap-1 rounded-xl border border-white/10 bg-[#151620] p-1">
                {(["mobile", "tablet", "desktop"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setDevice(item)}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                      device === item
                        ? "bg-purple-600 text-white shadow-lg shadow-purple-900/30"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    {item === "mobile"
                      ? "\u25af"
                      : item === "tablet"
                        ? "\u25ad"
                        : "\u25b1"}
                    <span className="ml-1 hidden sm:inline">
                      {item === "mobile"
                        ? "Celular"
                        : item === "tablet"
                          ? "Tablet"
                          : "PC"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex min-h-[650px] w-full min-w-0 justify-center overflow-auto bg-[#08090e] p-3 sm:min-h-[800px] sm:p-6 lg:p-8">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 50% 25%, rgba(126,34,206,0.15), transparent 35%), radial-gradient(circle at 90% 90%, rgba(192,38,211,0.10), transparent 30%)",
                }}
              />

              <div
                className="relative mx-auto w-full shrink-0 self-start overflow-hidden rounded-2xl border border-purple-400/20 shadow-[0_0_50px_rgba(147,51,234,0.12)] transition-all duration-300"
                style={{
                  width: previewWidth,
                  backgroundColor,
                }}
              >
                <div className="border-b border-white/10 bg-black/20 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                        P&#xE1;gina em constru&#xE7;&#xE3;o
                      </span>
                    </div>
                    <span className="text-[10px] text-purple-300">
                      {device === "mobile"
                        ? "MOBILE"
                        : device === "tablet"
                          ? "TABLET"
                          : "DESKTOP"}
                    </span>
                  </div>
                </div>

                <div className="min-w-0 px-4 py-8 sm:px-8 sm:py-10">
                  <div
                    className="mb-9 text-center text-sm font-black tracking-[0.35em]"
                    style={{ color: primaryColor }}
                  >
                    LINKFORGE
                  </div>

                  {template === "links" ? (
                    <div className="mx-auto max-w-[480px] text-center">
                      <button
                        type="button"
                        onClick={selecionarConteudo}
                        className="group mx-auto block rounded-full outline-none transition focus:ring-2 focus:ring-purple-400"
                        title="Editar imagem de perfil"
                      >
                        <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-purple-400/30 bg-white/10 shadow-[0_0_25px_rgba(147,51,234,0.15)] group-hover:ring-2 group-hover:ring-purple-400">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt="Perfil"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-3xl">&#x1F464;</span>
                          )}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={selecionarConteudo}
                        className="mt-5 block w-full break-words text-center text-3xl font-black text-white outline-none transition hover:text-purple-300"
                      >
                        {title}
                      </button>

                      <button
                        type="button"
                        onClick={selecionarConteudo}
                        className="mt-3 block w-full whitespace-pre-wrap text-center text-sm leading-7 text-white/60 outline-none transition hover:text-white"
                      >
                        {description ||
                          "Clique aqui para adicionar uma descri\u00e7\u00e3o."}
                      </button>

                      <div className="mt-7 space-y-3">
                        {links.map((link) => (
                          <div
                            key={link.id}
                            className="rounded-xl px-4 py-4 text-center text-sm font-bold text-white shadow-lg"
                            style={{
                              backgroundColor: primaryColor,
                              borderRadius: buttonRadius,
                            }}
                          >
                            {link.title || "Novo link"}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={selecionarConteudo}
                          className="w-full rounded-xl border border-dashed border-purple-400/40 p-3 text-xs text-purple-300 transition hover:bg-purple-500/10"
                        >
                          + Editar links
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mx-auto max-w-[700px]">
                      {imageUrl && (
                        <button
                          type="button"
                          onClick={selecionarConteudo}
                          className="mb-6 block w-full overflow-hidden rounded-2xl outline-none transition hover:ring-2 hover:ring-purple-400"
                          title="Editar imagem principal"
                        >
                          <img
                            src={imageUrl}
                            alt={title}
                            className="max-h-[400px] w-full object-cover"
                          />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={selecionarConteudo}
                        className="block w-full break-words text-left text-3xl font-black text-white outline-none transition hover:text-purple-300 sm:text-4xl"
                        title="Editar t&#xED;tulo"
                      >
                        {title}
                      </button>

                      <button
                        type="button"
                        onClick={selecionarConteudo}
                        className="mt-4 block w-full whitespace-pre-wrap break-words text-left text-sm leading-7 text-white/60 outline-none transition hover:text-white"
                        title="Editar descri&#xE7;&#xE3;o"
                      >
                        {description ||
                          "Clique aqui para adicionar uma descri\u00e7\u00e3o."}
                      </button>

                      {formattedPrice && (
                        <button
                          type="button"
                          onClick={selecionarConteudo}
                          className="mt-5 block text-left text-2xl font-black outline-none transition hover:opacity-80"
                          style={{ color: primaryColor }}
                          title="Editar pre&#xE7;o"
                        >
                          {formattedPrice}
                        </button>
                      )}

                      {(template === "product" ? formattedPrice : buttonUrl) && (
                        <div
                          className="mt-6 rounded-xl px-5 py-4 text-center font-bold text-white"
                          style={{
                            backgroundColor: primaryColor,
                            borderRadius: buttonRadius,
                          }}
                        >
                          {template === "services"
                            ? "Solicitar or\u00e7amento"
                            : "Comprar agora"}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={selecionarConteudo}
                        className="mt-3 text-xs text-purple-300 underline decoration-purple-400/30 underline-offset-4"
                      >
                        Editar conte&#xFA;do principal
                      </button>
                    </div>
                  )}

                  {blocks.length > 0 && (
                    <div className="mx-auto mt-8 max-w-[850px] space-y-5">
                      {blocks.map((block, index) => (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => selecionarBloco(block.id)}
                          className={`block w-full min-w-0 rounded-xl p-3 text-left transition duration-200 ${
                            selectedBlock === block.id
                              ? "bg-purple-500/[0.08] outline outline-2 outline-purple-400 shadow-[0_0_25px_rgba(147,51,234,0.12)]"
                              : "outline outline-1 outline-transparent hover:bg-white/[0.03] hover:outline-white/20"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-purple-300/60">
                              Elemento {index + 1}
                            </span>
                            <span className="text-[9px] text-white/25">
                              Toque para editar
                            </span>
                          </div>
                          {renderBloco(block)}
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="mt-10 text-center text-[10px] tracking-wider text-white/25">
                    CRIADO COM LINKFORGE
                  </p>
                </div>
              </div>
            </div>

            <footer className="border-t border-white/10 px-5 py-4 text-center text-[9px] font-semibold tracking-[0.2em] text-white/25">
              LINKFORGE STUDIO &#xB7; VISUAL PAGE BUILDER
            </footer>
          </section>
        </div>
      </form>
    </div>
  );
}
