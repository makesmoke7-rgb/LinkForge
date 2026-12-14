
"use client";

import { useState } from "react";
import { atualizarPagina } from "../../actions";
import ImageUploadEdit from "./image-upload-edit";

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
};

type Aba = "conteudo" | "design";

export default function EditorVisual({
  pagina,
}: {
  pagina: Pagina;
}) {
  const [aba, setAba] = useState<Aba>("conteudo");

  const [title, setTitle] = useState(pagina.title);
  const [description, setDescription] = useState(
    pagina.description || ""
  );
  const [price, setPrice] = useState(
    pagina.price?.toString() || ""
  );
  const [buttonUrl, setButtonUrl] = useState(
    pagina.button_url || ""
  );
  const [imageUrl, setImageUrl] = useState(
    pagina.image_url || ""
  );

  const [backgroundColor, setBackgroundColor] = useState(
    pagina.background_color || "#08090d"
  );

  const [primaryColor, setPrimaryColor] = useState(
    pagina.primary_color || "#9333ea"
  );

  const [buttonStyle, setButtonStyle] = useState(
    pagina.button_style || "rounded"
  );

  const [device, setDevice] = useState<"mobile" | "tablet" | "desktop">(
    "mobile"
  );

  const buttonRadius =
    buttonStyle === "square"
      ? "5px"
      : buttonStyle === "pill"
        ? "9999px"
        : "14px";

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#10111a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-purple-500";

  const labelClass = "block text-sm font-medium text-white/80";

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e15] shadow-2xl">

      {/* BARRA SUPERIOR */}

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#11121b] px-5 py-4">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600/15 text-lg font-bold text-purple-400">
            L
          </div>

          <div>
            <p className="text-sm font-semibold text-white">
              LINKFORGE
            </p>
            <p className="text-xs text-white/40">
              Editor visual
            </p>
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm font-medium text-white/80">
            {title || "Página sem título"}
          </p>
          <p className="text-xs text-white/35">
            Edição da página
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-emerald-400 sm:inline">
            ● Editor ativo
          </span>

          <button
            type="submit"
            form="editor-form"
            className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/20 transition hover:bg-purple-500 active:scale-95"
          >
            Salvar alterações
          </button>
        </div>

      </header>

      {/* ÁREA PRINCIPAL */}

      <div className="grid min-h-[800px] lg:grid-cols-[350px_minmax(0,1fr)]">

        {/* PAINEL DE EDIÇÃO */}

        <aside className="border-b border-white/10 bg-[#11121a] lg:border-b-0 lg:border-r">

          {/* ABAS */}

          <div className="grid grid-cols-2 border-b border-white/10 p-3">

            <button
              type="button"
              onClick={() => setAba("conteudo")}
              className={`rounded-xl px-3 py-3 text-sm font-semibold transition ${
                aba === "conteudo"
                  ? "bg-purple-600/15 text-purple-300"
                  : "text-white/45 hover:bg-white/5 hover:text-white"
              }`}
            >
              ◈ Conteúdo
            </button>

            <button
              type="button"
              onClick={() => setAba("design")}
              className={`rounded-xl px-3 py-3 text-sm font-semibold transition ${
                aba === "design"
                  ? "bg-purple-600/15 text-purple-300"
                  : "text-white/45 hover:bg-white/5 hover:text-white"
              }`}
            >
              ◉ Design
            </button>

          </div>

          <form
            id="editor-form"
            action={atualizarPagina}
            className="space-y-6 p-5"
          >

            <input
              type="hidden"
              name="id"
              value={pagina.id}
            />

            <input
              type="hidden"
              name="image_url"
              value={imageUrl}
            />

            {/* CONTEÚDO */}

            {aba === "conteudo" && (
              <div className="space-y-6">

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-400">
                    Informações
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-white">
                    Conteúdo da página
                  </h2>
                  <p className="mt-1 text-xs text-white/40">
                    Edite as informações que seus visitantes verão.
                  </p>
                </div>

                <div className="space-y-4">

                  <label className={labelClass}>
                    Nome do produto
                    <input
                      name="title"
                      required
                      maxLength={100}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className={inputClass}
                      placeholder="Ex: Produto Premium"
                    />
                  </label>

                  <label className={labelClass}>
                    Preço do produto
                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/40">
                        R$
                      </span>
                      <input
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className={`${inputClass} mt-0 pl-12`}
                        placeholder="49,90"
                      />
                    </div>
                  </label>

                  <label className={labelClass}>
                    Descrição
                    <textarea
                      name="description"
                      rows={5}
                      maxLength={2000}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className={`${inputClass} resize-y`}
                      placeholder="Descreva seu produto..."
                    />
                    <span className="mt-1 block text-right text-xs text-white/30">
                      {description.length}/2000
                    </span>
                  </label>

                </div>

                <div className="border-t border-white/10 pt-5">
                  <h3 className="mb-4 text-sm font-semibold text-white">
                    Imagem do produto
                  </h3>

                  <ImageUploadEdit
                    initialImageUrl={imageUrl}
                    onImageChange={setImageUrl}
                  />
                </div>

                <div className="border-t border-white/10 pt-5">
                  <h3 className="mb-4 text-sm font-semibold text-white">
                    Link de compra
                  </h3>

                  <label className={labelClass}>
                    WhatsApp ou checkout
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
                </div>

              </div>
            )}

            {/* DESIGN */}

            {aba === "design" && (
              <div className="space-y-6">

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-400">
                    Aparência
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-white">
                    Identidade visual
                  </h2>
                  <p className="mt-1 text-xs text-white/40">
                    Personalize as cores e os elementos da sua página.
                  </p>
                </div>

                <div className="space-y-5">

                  <div>
                    <label className={labelClass}>
                      Cor de fundo
                    </label>

                    <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#10111a] p-3">
                      <input
                        type="color"
                        name="background_color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent"
                      />

                      <div>
                        <p className="text-sm font-medium text-white">
                          Fundo da página
                        </p>
                        <p className="text-xs text-white/40">
                          {backgroundColor.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Cor principal
                    </label>

                    <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#10111a] p-3">
                      <input
                        type="color"
                        name="primary_color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent"
                      />

                      <div>
                        <p className="text-sm font-medium text-white">
                          Cor de destaque
                        </p>
                        <p className="text-xs text-white/40">
                          {primaryColor.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Formato dos botões
                    </label>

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
                  </div>

                </div>

                <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
                  <p className="text-sm font-semibold text-purple-300">
                    Dica de design
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-white/50">
                    Escolha cores que combinem entre si e mantenha um bom contraste para facilitar a leitura dos visitantes.
                  </p>
                </div>

              </div>
            )}

            <div className="border-t border-white/10 pt-5">
              <button
                type="submit"
                className="w-full rounded-xl bg-purple-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-purple-900/20 transition hover:bg-purple-500 active:scale-[0.98]"
              >
                Salvar alterações
              </button>

              <p className="mt-3 text-center text-xs text-white/35">
                Suas alterações serão salvas na sua conta.
              </p>
            </div>

          </form>

        </aside>

        {/* PRÉVIA */}

        <section className="flex min-w-0 flex-col bg-[#090a10]">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4">

            <div>
              <h2 className="text-sm font-semibold text-white">
                Pré-visualização
              </h2>
              <p className="mt-1 text-xs text-white/40">
                Acompanhe o resultado em tempo real.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#13141d] p-1">

              <button
                type="button"
                onClick={() => setDevice("mobile")}
                title="Celular"
                className={`rounded-lg px-3 py-2 text-xs transition ${
                  device === "mobile"
                    ? "bg-purple-600 text-white"
                    : "text-white/50 hover:text-white"
                }`}
              >
                ▯ Celular
              </button>

              <button
                type="button"
                onClick={() => setDevice("tablet")}
                title="Tablet"
                className={`rounded-lg px-3 py-2 text-xs transition ${
                  device === "tablet"
                    ? "bg-purple-600 text-white"
                    : "text-white/50 hover:text-white"
                }`}
              >
                ▭ Tablet
              </button>

              <button
                type="button"
                onClick={() => setDevice("desktop")}
                title="Computador"
                className={`rounded-lg px-3 py-2 text-xs transition ${
                  device === "desktop"
                    ? "bg-purple-600 text-white"
                    : "text-white/50 hover:text-white"
                }`}
              >
                ▱ Desktop
              </button>

            </div>

          </div>

          <div className="flex flex-1 items-start justify-center overflow-auto bg-[#090a10] p-4 sm:p-8">

            <div
              className={`my-auto w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all duration-300 ${
                device === "mobile"
                  ? "max-w-[375px]"
                  : device === "tablet"
                    ? "max-w-[650px]"
                    : "max-w-[1050px]"
              }`}
              style={{ backgroundColor }}
            >

              <div className="px-5 py-8 sm:px-8 sm:py-12">

                <div
                  className="mb-9 text-center text-sm font-black tracking-[0.35em]"
                  style={{ color: primaryColor }}
                >
                  LINKFORGE
                </div>

                <article className="mx-auto max-w-[650px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl">

                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={title || "Produto"}
                      className="max-h-[480px] w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-64 flex-col items-center justify-center gap-3 bg-white/[0.04] text-white/30">
                      <span className="text-4xl">▧</span>
                      <span className="text-sm">
                        Sua imagem aparecerá aqui
                      </span>
                    </div>
                  )}

                  <div className="space-y-5 p-6 sm:p-8">

                    <h1 className="break-words text-2xl font-bold text-white sm:text-3xl">
                      {title || "Nome do seu produto"}
                    </h1>

                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-white/60">
                      {description || "A descrição do seu produto aparecerá aqui."}
                    </p>

                    {price !== "" && (
                      <p
                        className="text-3xl font-extrabold"
                        style={{ color: primaryColor }}
                      >
                        {Number(price || 0).toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </p>
                    )}

                    <div
                      className="w-full px-5 py-4 text-center font-bold text-white shadow-lg"
                      style={{
                        backgroundColor: primaryColor,
                        borderRadius: buttonRadius,
                      }}
                    >
                      Comprar agora
                    </div>

                  </div>

                </article>

                <p className="mt-8 text-center text-xs text-white/30">
                  Página criada com LINKFORGE
                </p>

              </div>

            </div>

          </div>

          <footer className="border-t border-white/10 px-5 py-3">
            <p className="text-center text-xs text-white/30">
              LINKFORGE Studio · Editor visual
            </p>
          </footer>

        </section>

      </div>

    </div>
  );
}
