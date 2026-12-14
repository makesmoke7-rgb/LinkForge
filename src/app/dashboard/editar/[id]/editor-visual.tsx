
"use client";

import { useState } from "react";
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
  background_color: string | null;
  primary_color: string | null;
  button_style: string | null;
  template?: string | null;
  links?: LinkItem[] | null;
  blocks?: Block[] | null;
};

type Device = "mobile" | "tablet" | "desktop";

const tipos: { type: BlockType; nome: string; icon: string; descricao: string }[] = [
  { type: "heading", nome: "Título", icon: "T", descricao: "Título de destaque" },
  { type: "text", nome: "Texto", icon: "¶", descricao: "Parágrafo e informações" },
  { type: "image", nome: "Imagem", icon: "▧", descricao: "Imagem personalizada" },
  { type: "button", nome: "Botão", icon: "↗", descricao: "Botão com link externo" },
  { type: "video", nome: "Vídeo", icon: "▶", descricao: "Link para vídeo" },
  { type: "links", nome: "Lista de links", icon: "☷", descricao: "Vários links em sequência" },
  { type: "divider", nome: "Divisor", icon: "—", descricao: "Separar seções" },
  { type: "spacer", nome: "Espaçamento", icon: "↕", descricao: "Criar espaço entre blocos" },
];

const inputClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#10111a] px-3 py-3 text-sm text-white outline-none transition focus:border-purple-500";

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
      return { ...base, content: "Novo título" };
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
        links: [{ id: crypto.randomUUID(), title: "Meu link", url: "https://" }],
      };
    case "divider":
    case "spacer":
      return base;
  }
}

export default function EditorVisual({ pagina }: { pagina: Pagina }) {
  const [title, setTitle] = useState(pagina.title);
  const [description, setDescription] = useState(pagina.description || "");
  const [price, setPrice] = useState(pagina.price?.toString() || "");
  const [buttonUrl, setButtonUrl] = useState(pagina.button_url || "");
  const [imageUrl, setImageUrl] = useState(pagina.image_url || "");
  const [links, setLinks] = useState<LinkItem[]>(pagina.links || []);
  const [backgroundColor, setBackgroundColor] = useState(
    pagina.background_color || "#08090d"
  );
  const [primaryColor, setPrimaryColor] = useState(
    pagina.primary_color || "#9333ea"
  );
  const [buttonStyle, setButtonStyle] = useState(
    pagina.button_style || "rounded"
  );
  const [device, setDevice] = useState<Device>("mobile");
  const [aba, setAba] = useState<"blocos" | "conteudo" | "design">("blocos");
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<Block[]>(pagina.blocks || []);

  const template = pagina.template || "product";
  const buttonRadius =
    buttonStyle === "pill" ? "999px" : buttonStyle === "square" ? "5px" : "14px";

  const previewWidth = {
    mobile: "375px",
    tablet: "768px",
    desktop: "1024px",
  }[device];

  const primeiroLink = links[0]?.url || buttonUrl;

  const formattedPrice =
    price && Number.isFinite(Number(price))
      ? Number(price).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      : "";

  function adicionarBloco(type: BlockType) {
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

      if (index < 0 || next < 0 || next >= current.length) return current;

      const result = [...current];
      [result[index], result[next]] = [result[next], result[index]];
      return result;
    });
  }

  function atualizarLink(id: string, campo: "title" | "url", valor: string) {
    setLinks((current) =>
      current.map((link) =>
        link.id === id ? { ...link, [campo]: valor } : link
      )
    );
  }

  function renderBloco(block: Block, preview = false) {
    const alignment = block.alignment || "center";
    const textAlign = alignment;
    const size = block.size || "medium";
    const headingSize =
      size === "large" ? "text-4xl" : size === "small" ? "text-xl" : "text-2xl";

    if (block.type === "heading") {
      return (
        <h2
          className={`${headingSize} break-words font-black`}
          style={{ color: block.text_color || "#ffffff", textAlign }}
        >
          {block.content || "Seu título"}
        </h2>
      );
    }

    if (block.type === "text") {
      return (
        <p
          className="whitespace-pre-wrap break-words text-sm leading-7"
          style={{ color: block.text_color || "#d1d5db", textAlign }}
        >
          {block.content || "Seu texto aparecerá aqui."}
        </p>
      );
    }

    if (block.type === "image") {
      return block.image_url ? (
        <img
          src={block.image_url}
          alt={block.title || "Imagem"}
          className="max-h-[500px] w-full rounded-2xl object-cover"
        />
      ) : (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-white/20 text-sm text-white/35">
          Adicione uma imagem
        </div>
      );
    }

    if (block.type === "button") {
      return (
        <div className="flex justify-center">
          <div
            className="w-full max-w-md px-5 py-4 text-center font-bold text-white"
            style={{
              backgroundColor: block.background_color || primaryColor,
              color: block.text_color || "#ffffff",
              borderRadius:
                block.button_style === "pill"
                  ? "999px"
                  : block.button_style === "square"
                    ? "5px"
                    : "14px",
            }}
          >
            {block.title || "Seu botão"}
          </div>
        </div>
      );
    }

    if (block.type === "video") {
      return (
        <div className="rounded-xl border border-white/10 bg-black/30 p-5 text-center">
          <span className="text-3xl text-purple-300">▶</span>
          <p className="mt-2 text-sm text-white/60">
            {block.url ? "Vídeo configurado" : "Adicione o endereço do vídeo"}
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
      return <div className="h-px w-full bg-white/20" />;
    }

    if (block.type === "spacer") {
      return <div style={{ height: size === "large" ? 100 : size === "small" ? 24 : 55 }} />;
    }

    return null;
  }

  const blocoSelecionado = blocks.find((block) => block.id === selectedBlock);

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0c12] text-white shadow-2xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#11121b] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-600/20 text-xl font-black text-purple-300 shadow-lg shadow-purple-900/20">
            L
          </div>
          <div>
            <p className="font-bold tracking-wide">LINKFORGE STUDIO</p>
            <p className="text-xs text-white/40">Visual page builder</p>
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="text-[10px] uppercase tracking-widest text-emerald-400">
            ● Editor pronto para edição
          </p>
        </div>

        <button
          type="submit"
          form="editor-form"
          className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold shadow-lg shadow-purple-900/30 transition hover:bg-purple-500"
        >
          Salvar página
        </button>
      </header>

      <div className="grid min-h-[850px] lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="border-b border-white/10 bg-[#11121a] lg:border-b-0 lg:border-r">
          <div className="grid grid-cols-3 gap-1 border-b border-white/10 p-2">
            {[
              { id: "blocos", label: "Blocos", icon: "▦" },
              { id: "conteudo", label: "Conteúdo", icon: "◈" },
              { id: "design", label: "Design", icon: "◉" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAba(item.id as typeof aba)}
                className={`rounded-xl px-2 py-3 text-xs font-bold transition ${
                  aba === item.id
                    ? "bg-purple-600/20 text-purple-300"
                    : "text-white/40 hover:bg-white/5"
                }`}
              >
                <span className="mr-1">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>

          <form
            id="editor-form"
            action={atualizarPagina}
            className="space-y-5 p-4"
          >
            <input type="hidden" name="id" value={pagina.id} />
            <input type="hidden" name="image_url" value={imageUrl} />
            <input type="hidden" name="blocks" value={JSON.stringify(blocks)} />

            {template === "links" && (
              <>
                <input type="hidden" name="links" value={JSON.stringify(links)} />
                <input type="hidden" name="button_url" value={primeiroLink} />
              </>
            )}

            {aba === "blocos" && (
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400">
                    Construir página
                  </p>
                  <h2 className="mt-2 text-xl font-black">Adicionar elementos</h2>
                  <p className="mt-1 text-xs leading-5 text-white/40">
                    Escolha uma peça para adicionar à sua página.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {tipos.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => adicionarBloco(item.type)}
                      disabled={blocks.length >= 50}
                      className="group rounded-xl border border-white/10 bg-[#171823] p-3 text-left transition hover:border-purple-500/50 hover:bg-purple-500/10 disabled:opacity-40"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/15 text-lg font-black text-purple-300 transition group-hover:bg-purple-500/25">
                        {item.icon}
                      </span>
                      <span className="mt-3 block text-xs font-bold">{item.nome}</span>
                      <span className="mt-1 block text-[10px] leading-4 text-white/35">
                        {item.descricao}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-purple-500/20 bg-purple-500/[0.06] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-200">Sua estrutura</span>
                    <span className="text-xs text-purple-300">{blocks.length}/50</span>
                  </div>

                  {blocks.length === 0 ? (
                    <p className="mt-3 text-xs leading-5 text-white/40">
                      Nenhum bloco adicional. Escolha um elemento acima para começar.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {blocks.map((block, index) => {
                        const item = tipos.find((t) => t.type === block.type);
                        return (
                          <div
                            key={block.id}
                            className={`flex items-center gap-2 rounded-lg border p-2 ${
                              selectedBlock === block.id
                                ? "border-purple-400/60 bg-purple-500/15"
                                : "border-white/5 bg-black/20"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedBlock(block.id)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <span className="block text-[10px] text-white/35">
                                {index + 1}. {item?.nome}
                              </span>
                              <span className="block truncate text-xs font-semibold">
                                {block.content || block.title || item?.descricao}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => moverBloco(block.id, -1)}
                              disabled={index === 0}
                              className="rounded px-1.5 py-1 text-xs text-white/60 hover:bg-white/10 disabled:opacity-20"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              onClick={() => moverBloco(block.id, 1)}
                              disabled={index === blocks.length - 1}
                              className="rounded px-1.5 py-1 text-xs text-white/60 hover:bg-white/10 disabled:opacity-20"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => excluirBloco(block.id)}
                              className="rounded px-1.5 py-1 text-xs text-red-400 hover:bg-red-500/10"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {blocoSelecionado && (
                  <div className="space-y-4 rounded-xl border border-purple-500/30 bg-[#171521] p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-purple-200">
                        Editar {tipos.find((t) => t.type === blocoSelecionado.type)?.nome}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSelectedBlock(null)}
                        className="text-xs text-white/40"
                      >
                        Fechar
                      </button>
                    </div>

                    {(blocoSelecionado.type === "heading" ||
                      blocoSelecionado.type === "text") && (
                      <label className={labelClass}>
                        {blocoSelecionado.type === "heading" ? "Título" : "Texto"}
                        <textarea
                          rows={blocoSelecionado.type === "heading" ? 2 : 5}
                          maxLength={5000}
                          value={blocoSelecionado.content || ""}
                          onChange={(e) =>
                            atualizarBloco(blocoSelecionado.id, { content: e.target.value })
                          }
                          className={inputClass}
                        />
                      </label>
                    )}

                    {blocoSelecionado.type === "button" && (
                      <>
                        <label className={labelClass}>
                          Texto do botão
                          <input
                            value={blocoSelecionado.title || ""}
                            onChange={(e) =>
                              atualizarBloco(blocoSelecionado.id, { title: e.target.value })
                            }
                            className={inputClass}
                          />
                        </label>
                        <label className={labelClass}>
                          Endereço do botão
                          <input
                            type="url"
                            value={blocoSelecionado.url || ""}
                            onChange={(e) =>
                              atualizarBloco(blocoSelecionado.id, { url: e.target.value })
                            }
                            className={inputClass}
                            placeholder="https://..."
                          />
                        </label>
                      </>
                    )}

                    {blocoSelecionado.type === "image" && (
                      <label className={labelClass}>
                        Endereço da imagem
                        <input
                          type="url"
                          value={blocoSelecionado.image_url || ""}
                          onChange={(e) =>
                            atualizarBloco(blocoSelecionado.id, { image_url: e.target.value })
                          }
                          className={inputClass}
                          placeholder="https://..."
                        />
                      </label>
                    )}

                    {blocoSelecionado.type === "video" && (
                      <label className={labelClass}>
                        Link do vídeo
                        <input
                          type="url"
                          value={blocoSelecionado.url || ""}
                          onChange={(e) =>
                            atualizarBloco(blocoSelecionado.id, { url: e.target.value })
                          }
                          className={inputClass}
                          placeholder="https://..."
                        />
                      </label>
                    )}

                    {blocoSelecionado.type === "links" && (
                      <div className="space-y-3">
                        {(blocoSelecionado.links || []).map((link) => (
                          <div key={link.id} className="rounded-lg bg-black/20 p-3">
                            <input
                              value={link.title}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  links: blocoSelecionado.links?.map((item) =>
                                    item.id === link.id
                                      ? { ...item, title: e.target.value }
                                      : item
                                  ),
                                })
                              }
                              className={inputClass}
                              placeholder="Nome do link"
                            />
                            <input
                              value={link.url}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  links: blocoSelecionado.links?.map((item) =>
                                    item.id === link.id
                                      ? { ...item, url: e.target.value }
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
                              className="mt-2 text-xs text-red-400"
                            >
                              Remover link
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            atualizarBloco(blocoSelecionado.id, {
                              links: [
                                ...(blocoSelecionado.links || []),
                                { id: crypto.randomUUID(), title: "Novo link", url: "https://" },
                              ],
                            })
                          }
                          className="w-full rounded-lg border border-dashed border-purple-500/40 p-3 text-xs font-bold text-purple-300"
                        >
                          + Adicionar link
                        </button>
                      </div>
                    )}

                    {!["divider", "spacer"].includes(blocoSelecionado.type) && (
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
                            <option value="medium">Médio</option>
                            <option value="large">Grande</option>
                          </select>
                        </label>

                        <div className="grid grid-cols-2 gap-3">
                          <label className={labelClass}>
                            Cor do texto
                            <input
                              type="color"
                              value={blocoSelecionado.text_color || "#ffffff"}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  text_color: e.target.value,
                                })
                              }
                              className="mt-2 h-11 w-full rounded-lg bg-[#10111a]"
                            />
                          </label>
                          <label className={labelClass}>
                            Cor de fundo
                            <input
                              type="color"
                              value={blocoSelecionado.background_color || primaryColor}
                              onChange={(e) =>
                                atualizarBloco(blocoSelecionado.id, {
                                  background_color: e.target.value,
                                })
                              }
                              className="mt-2 h-11 w-full rounded-lg bg-[#10111a]"
                            />
                          </label>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {aba === "conteudo" && (
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400">
                    Configurações principais
                  </p>
                  <h2 className="mt-2 text-xl font-black">Conteúdo da página</h2>
                </div>

                <label className={labelClass}>
                  Nome da página
                  <input
                    name="title"
                    required
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Descrição
                  <textarea
                    name="description"
                    rows={5}
                    maxLength={2000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={inputClass}
                  />
                </label>

                {(template === "product" || template === "services") && (
                  <label className={labelClass}>
                    Preço ou valor
                    <input
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className={inputClass}
                      placeholder="49.90"
                    />
                  </label>
                )}

                <div>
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
                    <p className="text-sm font-bold">Seus links principais</p>
                    {links.map((link) => (
                      <div key={link.id} className="rounded-xl border border-white/10 p-3">
                        <input
                          value={link.title}
                          onChange={(e) => atualizarLink(link.id, "title", e.target.value)}
                          className={inputClass}
                          placeholder="Nome do link"
                        />
                        <input
                          type="url"
                          value={link.url}
                          onChange={(e) => atualizarLink(link.id, "url", e.target.value)}
                          className={inputClass}
                          placeholder="https://..."
                        />
                        <button
                          type="button"
                          onClick={() => setLinks((current) => current.filter((item) => item.id !== link.id))}
                          className="mt-2 text-xs text-red-400"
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
                          { id: crypto.randomUUID(), title: "", url: "" },
                        ])
                      }
                      className="w-full rounded-xl border border-dashed border-purple-500/40 p-3 text-sm font-bold text-purple-300 disabled:opacity-40"
                    >
                      + Adicionar link
                    </button>
                  </div>
                ) : (
                  <label className={labelClass}>
                    Link principal
                    <input
                      name="button_url"
                      type="url"
                      required
                      value={buttonUrl}
                      onChange={(e) => setButtonUrl(e.target.value)}
                      className={inputClass}
                      placeholder="https://..."
                    />
                  </label>
                )}
              </div>
            )}

            {aba === "design" && (
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400">
                    Identidade visual
                  </p>
                  <h2 className="mt-2 text-xl font-black">Design da página</h2>
                </div>

                <label className={labelClass}>
                  Cor de fundo
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#10111a] p-3">
                    <input
                      type="color"
                      name="background_color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="h-10 w-12 cursor-pointer bg-transparent"
                    />
                    <span className="text-sm">{backgroundColor.toUpperCase()}</span>
                  </div>
                </label>

                <label className={labelClass}>
                  Cor principal
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#10111a] p-3">
                    <input
                      type="color"
                      name="primary_color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-10 w-12 cursor-pointer bg-transparent"
                    />
                    <span className="text-sm">{primaryColor.toUpperCase()}</span>
                  </div>
                </label>

                <label className={labelClass}>
                  Formato dos botões
                  <select
                    name="button_style"
                    value={buttonStyle}
                    onChange={(e) => setButtonStyle(e.target.value)}
                    className={inputClass}
                  >
                    <option value="rounded">Arredondado</option>
                    <option value="square">Quadrado</option>
                    <option value="pill">Pílula</option>
                  </select>
                </label>

                <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
                  <p className="text-sm font-bold text-purple-300">Dica de design</p>
                  <p className="mt-2 text-xs leading-6 text-white/45">
                    Use contraste entre o fundo, os textos e os botões para criar uma página clara e profissional.
                  </p>
                </div>
              </div>
            )}

            <div className="border-t border-white/10 pt-4">
              <button
                type="submit"
                className="w-full rounded-xl bg-purple-600 px-5 py-4 text-sm font-black shadow-lg shadow-purple-900/20 transition hover:bg-purple-500"
              >
                Salvar alterações
              </button>
              <p className="mt-3 text-center text-[10px] text-white/30">
                LINKFORGE STUDIO · Seus dados ficam salvos na sua conta
              </p>
            </div>
          </form>
        </aside>

        <section className="flex min-w-0 flex-col bg-[#090a10]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div>
              <p className="text-sm font-bold">Pré-visualização ao vivo</p>
              <p className="mt-1 text-xs text-white/35">
                Veja sua página enquanto constrói.
              </p>
            </div>

            <div className="flex gap-1 rounded-xl border border-white/10 bg-[#14151e] p-1">
              {(["mobile", "tablet", "desktop"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDevice(item)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    device === item
                      ? "bg-purple-600 text-white"
                      : "text-white/45 hover:text-white"
                  }`}
                >
                  {item === "mobile" ? "▯" : item === "tablet" ? "▭" : "▱"}
                  <span className="ml-1 hidden sm:inline">
                    {item === "mobile" ? "Celular" : item === "tablet" ? "Tablet" : "PC"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-h-[700px] w-full justify-center overflow-auto bg-[#08090e] p-4 sm:p-8">
            <div
              className="shrink-0 self-start overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all duration-300"
              style={{ width: previewWidth, backgroundColor }}
            >
              <div className="px-5 py-8 sm:px-9 sm:py-12">
                <div
                  className="mb-9 text-center text-sm font-black tracking-[0.35em]"
                  style={{ color: primaryColor }}
                >
                  LINKFORGE
                </div>

                {template === "links" ? (
                  <div className="mx-auto max-w-[480px] text-center">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white/10">
                      {imageUrl ? (
                        <img src={imageUrl} alt="Perfil" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-3xl">👤</span>
                      )}
                    </div>
                    <h1 className="mt-5 break-words text-3xl font-black">{title}</h1>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/60">{description}</p>
                    <div className="mt-7 space-y-3">
                      {links.map((link) => (
                        <div
                          key={link.id}
                          className="rounded-xl px-4 py-4 text-center text-sm font-bold text-white"
                          style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
                        >
                          {link.title || "Novo link"}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto max-w-[700px]">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={title}
                        className="mb-6 max-h-[400px] w-full rounded-2xl object-cover"
                      />
                    )}
                    <h1 className="break-words text-3xl font-black sm:text-4xl">{title}</h1>
                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-white/60">
                      {description}
                    </p>
                    {formattedPrice && (
                      <p className="mt-5 text-2xl font-black" style={{ color: primaryColor }}>
                        {formattedPrice}
                      </p>
                    )}
                    {buttonUrl && (
                      <div
                        className="mt-6 rounded-xl px-5 py-4 text-center font-bold text-white"
                        style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
                      >
                        {template === "services" ? "Solicitar orçamento" : "Comprar agora"}
                      </div>
                    )}
                  </div>
                )}

                {blocks.length > 0 && (
                  <div className="mx-auto mt-8 max-w-[850px] space-y-6">
                    {blocks.map((block) => (
                      <div
                        key={block.id}
                        onClick={() => {
                          setSelectedBlock(block.id);
                          setAba("blocos");
                        }}
                        className={`cursor-pointer rounded-xl p-2 transition ${
                          selectedBlock === block.id
                            ? "outline outline-2 outline-purple-500"
                            : "outline outline-1 outline-transparent hover:outline-white/20"
                        }`}
                      >
                        {renderBloco(block, true)}
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-10 text-center text-[10px] tracking-wider text-white/25">
                  CRIADO COM LINKFORGE
                </p>
              </div>
            </div>
          </div>

          <footer className="border-t border-white/10 px-5 py-3 text-center text-[10px] tracking-widest text-white/25">
            LINKFORGE STUDIO · PAGE BUILDER
          </footer>
        </section>
      </div>
    </div>
  );
}
