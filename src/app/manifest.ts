import type { MetadataRoute } from "next";

// Permite instalar o painel na tela inicial do celular (necessário para
// receber avisos de venda no iPhone).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LINKFORGE",
    short_name: "LINKFORGE",
    description: "Páginas profissionais de vendas, com pagamento por Pix.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#07060d",
    theme_color: "#08080d",
    lang: "pt-BR",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
