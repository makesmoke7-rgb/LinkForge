import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LINKFORGE",
  description: "Crie páginas profissionais de vendas em minutos.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
