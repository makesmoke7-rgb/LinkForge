"use client";

import { useEffect, useState } from "react";
import { CtaLink, Logo } from "./ui";
import { HREF_CRIAR, NAV, ROTAS } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#inicio" aria-label="LINKFORGE, início" onClick={close}>
          <Logo />
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
          {NAV.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-white/65 transition hover:text-white">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <CtaLink href={ROTAS.login} className="btn btn-ghost h-10 px-5">Entrar</CtaLink>
          <CtaLink href={HREF_CRIAR} className="btn btn-primary h-10 px-5">Criar minha página</CtaLink>
        </div>

        <button
          type="button"
          className="relative h-11 w-11 rounded-full border border-white/10 bg-white/5 lg:hidden"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((o) => !o)}
        >
          <span className={`absolute left-3 right-3 top-[15px] h-0.5 rounded bg-white transition duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
          <span className={`absolute left-3 right-3 top-[27px] h-0.5 rounded bg-white transition duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
        </button>
      </div>

      <div
        id="menu-mobile"
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out lg:hidden ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-1 px-5 pb-5 pt-1">
            {NAV.map((l) => (
              <a key={l.href} href={l.href} onClick={close} className="rounded-xl px-3 py-3.5 text-base text-white/80 active:bg-white/5">
                {l.label}
              </a>
            ))}
            <div className="mt-3 grid gap-3">
              <CtaLink href={ROTAS.login} className="btn btn-ghost">Entrar</CtaLink>
              <CtaLink href={HREF_CRIAR} className="btn btn-primary">Criar minha página</CtaLink>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
