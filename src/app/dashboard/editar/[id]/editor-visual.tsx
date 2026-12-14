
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
  template?: string | null;
};

type Aba = "conteudo" | "design";
type Device = "mobile" | "tablet" | "desktop";
type Template = "product" | "services" | "portfolio" | "links";

export default function EditorVisual({ pagina }: { pagina: Pagina }) {
  const [aba, setAba] = useState<Aba>("conteudo");
  const [title, setTitle] = useState(pagina.title);
  const [description, setDescription] = useState(pagina.description || "");
  const [price, setPrice] = useState(pagina.price?.toString() || "");
  const [buttonUrl, setButtonUrl] = useState(pagina.button_url || "");
  const [imageUrl, setImageUrl] = useState(pagina.image_url || "");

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

  const templatesPermitidos: Template[] = [
    "product",
    "services",
    "portfolio",
    "links",
  ];

  const template: Template = templatesPermitidos.includes(
    pagina.template as Template
  )
    ? (pagina.template as Template)
    : "product";

  const configuracoes = {
    product: {
      nome: "Loja / Produto",
      titulo: "Nome do produto",
      preco: "Preço do produto",
      imagem: "Imagem do produto",
      link: "Link de compra",
      linkDescricao: "WhatsApp ou checkout",
      botao: "Comprar agora",
      placeholder: "Descreva seu produto...",
      tituloPreview: "Nome do seu produto",
      descricaoPreview: "A descrição do seu produto aparecerá aqui.",
    },
    services: {
      nome: "Serviços",
      titulo: "Nome do serviço ou empresa",
      preco: "Valor do serviço",
      imagem: "Imagem de apresentação",
      link: "Link de orçamento",
      linkDescricao: "WhatsApp ou orçamento",
      botao: "Solicitar orçamento",
      placeholder: "Apresente seus serviços...",
      tituloPreview: "Nome do seu serviço",
      descricaoPreview: "Apresente seus serviços e explique como você pode ajudar.",
    },
    portfolio: {
      nome: "Portfólio",
      titulo: "Seu nome ou nome profissional",
      preco: "Valor (opcional)",
      imagem: "Imagem de destaque",
      link: "Link de contato",
      linkDescricao: "WhatsApp ou contato",
      botao: "Entrar em contato",
      placeholder: "Conte um pouco sobre seu trabalho...",
      tituloPreview: "Seu nome profissional",
      descricaoPreview: "Mostre seu trabalho, sua experiência e seus projetos.",
    },
    links: {
      nome: "Página de links",
      titulo: "Nome ou perfil",
      preco: "Preço (opcional)",
      imagem: "Foto ou imagem de perfil",
      link: "Link principal",
      linkDescricao: "Cole seu link principal",
      botao: "Acessar link",
      placeholder: "Escreva uma breve apresentação...",
      tituloPreview: "Seu perfil",
      descricaoPreview: "Seus links e informações em um só lugar.",
    },
  }[template];

  const buttonRadius =
    buttonStyle === "square"
      ? "5px"
      : buttonStyle === "pill"
        ? "9999px"
        : "14px";

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#10111a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-purple-500";

  const labelClass = "block text-sm font-medium text-white/80";

  const previewWidth = {
    mobile: "375px",
    tablet: "768px",
    desktop: "1024px",
  }[device];

  const formattedPrice =
    price !== "" && Number.isFinite(Number(price))
      ? Number(price).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      : "";

  const previewButton = (
    <div
      className="w-full px-5 py-4 text-center font-bold text-white shadow-lg"
      style={{
        backgroundColor: primaryColor,
        borderRadius: buttonRadius,
      }}
    >
      {configuracoes.botao}
    </div>
  );

  const previewImage = imageUrl ? (
    <img
      src={imageUrl}
      alt={title || configuracoes.nome}
      className="max-h-[480px] w-full object-cover"
    />
  ) : (
    <div className="flex h-64 flex-col items-center justify-center gap-3 bg-white/[0.04] text-white/30">
      <span className="text-4xl">▧</span>
      <span className="text-sm">Sua imagem aparecerá aqui</span>
    </div>
  );

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e15] shadow-2xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#11121b] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600/15 text-lg font-bold text-purple-400">
            L
          </div>
          <div>
            <p className="text-sm font-semibold text-white">LINKFORGE</p>
            <p className="text-xs text-white/40">Editor visual · {configuracoes.nome}</p>
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm font-medium text-white/80">
            {title || "Página sem título"}
          </p>
          <p className="text-xs text-white/35">Edição da página</p>
        </div>

        <button
          type="submit"
          form="editor-form"
          className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
        >
          Salvar alterações
        </button>
      </header>

      <div className="grid min-h-[800px] lg:grid-cols-[350px_minmax(0,1fr)]">
        <aside className="border-b border-white/10 bg-[#11121a] lg:border-b-0 lg:border-r">
          <div className="grid grid-cols-2 border-b border-white/10 p-3">
            <button
              type="button"
              onClick={() => setAba("conteudo")}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ${
                aba === "conteudo"
                  ? "bg-purple-600/15 text-purple-300"
                  : "text-white/45 hover:bg-white/5"
              }`}
            >
              ◈ Conteúdo
            </button>

            <button
              type="button"
              onClick={() => setAba("design")}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ${
                aba === "design"
                  ? "bg-purple-600/15 text-purple-300"
                  : "text-white/45 hover:bg-white/5"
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
            <input type="hidden" name="id" value={pagina.id} />
            <input type="hidden" name="image_url" value={imageUrl} />

            <div className={aba === "conteudo" ? "block space-y-6" : "hidden"}>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-400">
                  Informações
                </p>
                <h2 className="mt-2 text-lg font-semibold text-white">
                  Conteúdo da página
                </h2>
                <p className="mt-1 text-xs text-white/40">
                  Modelo selecionado: {configuracoes.nome}
                </p>
              </div>

              <label className={labelClass}>
                {configuracoes.titulo}
                <input
                  name="title"
                  required
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={inputClass}
                  placeholder={configuracoes.tituloPreview}
                />
              </label>

              <label className={labelClass}>
                {configuracoes.preco}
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
                    placeholder="49.90"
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
                  placeholder={configuracoes.placeholder}
                />
                <span className="mt-1 block text-right text-xs text-white/30">
                  {description.length}/2000
                </span>
              </label>

              <div className="border-t border-white/10 pt-5">
                <h3 className="mb-4 text-sm font-semibold text-white">
                  {configuracoes.imagem}
                </h3>
                <ImageUploadEdit
                  initialImageUrl={pagina.image_url || ""}
                  onImageChange={setImageUrl}
                />
              </div>

              <div className="border-t border-white/10 pt-5">
                <h3 className="mb-4 text-sm font-semibold text-white">
                  {configuracoes.link}
                </h3>
                <label className={labelClass}>
                  {configuracoes.linkDescricao}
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

            <div className={aba === "design" ? "block space-y-6" : "hidden"}>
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

              <div>
                <label className={labelClass}>Cor de fundo</label>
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
                <label className={labelClass}>Cor principal</label>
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
                <label className={labelClass}>Formato dos botões</label>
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

              <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
                <p className="text-sm font-semibold text-purple-300">
                  Dica de design
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/50">
                  Escolha cores que combinem entre si e mantenha um bom contraste.
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <button
                type="submit"
                className="w-full rounded-xl bg-purple-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-purple-500 active:scale-[0.98]"
              >
                Salvar alterações
              </button>
              <p className="mt-3 text-center text-xs text-white/35">
                Suas alterações serão salvas na sua conta.
              </p>
            </div>
          </form>
        </aside>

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

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#13141d] p-1">
              {(["mobile", "tablet", "desktop"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDevice(item)}
                  className={`rounded-lg px-3 py-2 text-xs transition ${
                    device === item
                      ? "bg-purple-600 text-white"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  {item === "mobile"
                    ? "▯ Celular"
                    : item === "tablet"
                      ? "▭ Tablet"
                      : "▱ Computador"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-h-[700px] w-full justify-center overflow-auto bg-[#090a10] p-4 sm:p-8">
            <div
              className="shrink-0 self-start overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all duration-300"
              style={{
                width: previewWidth,
                maxWidth: "none",
                backgroundColor,
              }}
            >
              <div className="px-5 py-8 sm:px-8 sm:py-12">
                <div
                  className="mb-9 text-center text-sm font-black tracking-[0.35em]"
                  style={{ color: primaryColor }}
                >
                  LINKFORGE
                </div>

                {template === "product" && (
                  <article className="mx-auto max-w-[650px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl">
                    {previewImage}

                    <div className="space-y-5 p-6 sm:p-8">
                      <h1 className="break-words text-2xl font-bold text-white sm:text-3xl">
                        {title || configuracoes.tituloPreview}
                      </h1>

                      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-white/60">
                        {description || configuracoes.descricaoPreview}
                      </p>

                      {formattedPrice && (
                        <p
                          className="text-3xl font-extrabold"
                          style={{ color: primaryColor }}
                        >
                          {formattedPrice}
                        </p>
                      )}

                      {previewButton}
                    </div>
                  </article>
                )}

                {template === "services" && (
                  <article className="mx-auto max-w-[750px] overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-xl">
                    <div className="px-6 py-10 text-center sm:px-12 sm:py-16">
                      <p
                        className="text-xs font-bold uppercase tracking-[0.3em]"
                        style={{ color: primaryColor }}
                      >
                        Serviços profissionais
                      </p>

                      <h1 className="mt-5 break-words text-3xl font-black text-white sm:text-5xl">
                        {title || configuracoes.tituloPreview}
                      </h1>

                      <p className="mx-auto mt-5 max-w-xl whitespace-pre-wrap break-words text-sm leading-7 text-white/60 sm:text-base">
                        {description || configuracoes.descricaoPreview}
                      </p>

                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={title || "Serviços"}
                          className="mt-9 max-h-[400px] w-full rounded-2xl object-cover"
                        />
                      ) : (
                        <div className="mt-9 flex h-56 items-center justify-center rounded-2xl bg-white/[0.04] text-4xl text-white/30">
                          ▧
                        </div>
                      )}

                      {formattedPrice && (
                        <p
                          className="mt-8 text-2xl font-extrabold"
                          style={{ color: primaryColor }}
                        >
                          A partir de {formattedPrice}
                        </p>
                      )}

                      <div className="mt-8">{previewButton}</div>
                    </div>
                  </article>
                )}

                {template === "portfolio" && (
                  <article className="mx-auto max-w-[850px]">
                    <div className="py-8 sm:py-14">
                      <p
                        className="text-xs font-bold uppercase tracking-[0.3em]"
                        style={{ color: primaryColor }}
                      >
                        Portfólio profissional
                      </p>

                      <h1 className="mt-5 break-words text-4xl font-black leading-tight text-white sm:text-6xl">
                        {title || configuracoes.tituloPreview}
                      </h1>

                      <p className="mt-6 max-w-2xl whitespace-pre-wrap break-words text-base leading-8 text-white/60">
                        {description || configuracoes.descricaoPreview}
                      </p>
                    </div>

                    <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
                      {previewImage}
                    </div>

                    <div className="mt-8 max-w-sm">
                      {previewButton}
                    </div>
                  </article>
                )}

                {template === "links" && (
                  <article className="mx-auto max-w-[480px] rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-10 text-center shadow-xl sm:px-10">
                    <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-white/10 bg-white/[0.05]">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={title || "Perfil"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl text-white/30">👤</span>
                      )}
                    </div>

                    <h1 className="mt-6 break-words text-2xl font-bold text-white sm:text-3xl">
                      {title || configuracoes.tituloPreview}
                    </h1>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-white/60">
                      {description || configuracoes.descricaoPreview}
                    </p>

                    {formattedPrice && (
                      <p
                        className="mt-5 text-xl font-extrabold"
                        style={{ color: primaryColor }}
                      >
                        {formattedPrice}
                      </p>
                    )}

                    <div className="mt-8">{previewButton}</div>
                  </article>
                )}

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
