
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

export default function EditorVisual({
  pagina,
}: {
  pagina: Pagina;
}) {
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
  const [device, setDevice] = useState<"mobile" | "desktop">(
    "mobile"
  );

  const buttonRadius =
    buttonStyle === "square"
      ? "6px"
      : buttonStyle === "pill"
        ? "9999px"
        : "12px";

  return (
    <div className="mt-8 grid items-start gap-8 xl:grid-cols-[420px_1fr]">

      <form
        action={atualizarPagina}
        className="card space-y-6 p-6"
      >
        <input type="hidden" name="id" value={pagina.id} />

        <div>
          <h2 className="text-xl font-semibold">
            Editor da página
          </h2>
          <p className="mt-1 text-sm text-white/50">
            Altere os campos e acompanhe o resultado.
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold">Produto</h3>

          <label className="block text-sm">
            Nome do produto
            <input
              name="title"
              required
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <label className="block text-sm">
            Preço (R$)
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <label className="block text-sm">
            Descrição
            <textarea
              name="description"
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>

          <ImageUploadEdit
            initialImageUrl={imageUrl}
            onImageChange={setImageUrl}
          />

          <input
            type="hidden"
            name="image_url"
            value={imageUrl}
          />

          <label className="block text-sm">
            Link do WhatsApp ou checkout
            <input
              name="button_url"
              type="url"
              required
              value={buttonUrl}
              onChange={(e) => setButtonUrl(e.target.value)}
              placeholder="https://..."
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3"
            />
          </label>
        </div>

        <div className="border-t border-white/10 pt-6">
          <h3 className="font-semibold">
            Personalização visual
          </h3>

          <label className="mt-5 flex items-center justify-between gap-4 text-sm">
            Cor de fundo
            <input
              type="color"
              name="background_color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="h-12 w-16 cursor-pointer rounded-lg bg-transparent"
            />
          </label>

          <label className="mt-4 flex items-center justify-between gap-4 text-sm">
            Cor principal
            <input
              type="color"
              name="primary_color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="h-12 w-16 cursor-pointer rounded-lg bg-transparent"
            />
          </label>

          <label className="mt-5 block text-sm">
            Formato do botão
            <select
              name="button_style"
              value={buttonStyle}
              onChange={(e) => setButtonStyle(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#11131b] p-3"
            >
              <option value="rounded">Arredondado</option>
              <option value="square">Quadrado</option>
              <option value="pill">Pílula</option>
            </select>
          </label>
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Salvar alterações
        </button>
      </form>

      <section className="card min-w-0 overflow-hidden p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Prévia em tempo real</h2>
            <p className="text-xs text-white/50">
              Veja como sua página ficará.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`rounded-lg px-3 py-2 text-sm ${
                device === "mobile"
                  ? "bg-purple-600 text-white"
                  : "bg-white/5 text-white/60"
              }`}
            >
              Celular
            </button>

            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`rounded-lg px-3 py-2 text-sm ${
                device === "desktop"
                  ? "bg-purple-600 text-white"
                  : "bg-white/5 text-white/60"
              }`}
            >
              Computador
            </button>
          </div>
        </div>

        <div className="flex min-h-[600px] justify-center overflow-x-auto rounded-2xl bg-[#08090d] p-3 sm:p-6">
          <div
            className={`my-auto w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all ${
              device === "mobile"
                ? "max-w-[375px]"
                : "max-w-[850px]"
            }`}
            style={{ backgroundColor }}
          >
            <div className="px-5 py-8">
              <div
                className="mb-7 text-center text-sm font-bold tracking-[0.3em]"
                style={{ color: primaryColor }}
              >
                LINKFORGE
              </div>

              <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={title || "Produto"}
                    className="max-h-[380px] w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-white/5 text-sm text-white/30">
                    Sua imagem aparecerá aqui
                  </div>
                )}

                <div className="space-y-5 p-6">
                  <h1 className="break-words text-2xl font-bold text-white">
                    {title || "Nome do seu produto"}
                  </h1>

                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-white/65">
                    {description || "A descrição do seu produto aparecerá aqui."}
                  </p>

                  {price !== "" && (
                    <p
                      className="text-3xl font-bold"
                      style={{ color: primaryColor }}
                    >
                      {Number(price || 0).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </p>
                  )}

                  <div
                    className="w-full px-5 py-4 text-center font-bold text-white"
                    style={{
                      backgroundColor: primaryColor,
                      borderRadius: buttonRadius,
                    }}
                  >
                    Comprar agora
                  </div>
                </div>
              </article>

              <p className="mt-6 text-center text-xs text-white/30">
                Página criada com LINKFORGE
              </p>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-white/40">
          A prévia acompanha suas alterações antes de salvar.
        </p>
      </section>
    </div>
  );
}
