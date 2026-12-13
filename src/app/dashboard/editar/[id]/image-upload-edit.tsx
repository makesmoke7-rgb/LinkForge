
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ImageUploadEdit({
  initialImageUrl,
  onImageChange,
}: {
  initialImageUrl: string;
  onImageChange: (url: string) => void;
}) {
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Selecione uma imagem válida.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Faça login novamente.");
      }

      const extension = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, file, { upsert: false });

      if (error) throw error;

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);

      setImageUrl(data.publicUrl);
      onImageChange(data.publicUrl);
      setMessage("Nova imagem enviada!");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Erro ao enviar imagem."
      );
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium">
        Foto do produto
      </label>

      {imageUrl && (
        <img
          src={imageUrl}
          alt="Prévia do produto"
          className="max-h-64 w-full rounded-xl object-contain"
        />
      )}

      <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/5 p-6 text-center">
        <span className="text-sm text-white/70">
          {loading
            ? "Enviando imagem..."
            : imageUrl
              ? "Trocar imagem"
              : "Selecionar imagem da galeria"}
        </span>

        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={loading}
          onChange={handleUpload}
        />
      </label>

      <input
        type="hidden"
        name="image_url"
        value={imageUrl}
      />

      {message && (
        <p className="text-sm text-white/60">{message}</p>
      )}
    </div>
  );
}
