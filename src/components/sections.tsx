
import type { ReactNode } from "react";
import { CtaLink, Icon, Logo, type IconName } from "./ui";
import { HeroStage, Phone, type Variant } from "./mockups";
import { Reveal } from "./reveal";
import { HREF_CRIAR, NAV, ROTAS } from "@/lib/site";

function SectionHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Reveal className="mx-auto max-w-2xl px-5 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ember">
        {eyebrow}
      </p>

      <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
        {title}
      </h2>

      {children && (
        <p className="mt-4 text-base text-white/60 sm:text-lg">
          {children}
        </p>
      )}
    </Reveal>
  );
}

function IconBox({ name }: { name: IconName }) {
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-gold/20 to-rose/10 text-gold">
      <Icon name={name} className="h-6 w-6" />
    </span>
  );
}

/* ───────────── HERO ───────────── */

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative isolate scroll-mt-24 pb-16 pt-28 md:pt-36 lg:pb-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="bg-grid absolute inset-0" />

        <div
          className="animate-drift absolute -left-40 -top-32 h-[520px] w-[520px] rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, rgb(168 85 247 / .28), transparent)",
          }}
        />

        <div
          className="animate-drift absolute -right-32 top-40 h-[460px] w-[460px] rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, rgb(147 51 234 / .2), transparent)",
          }}
        />

        <div
          className="animate-drift absolute bottom-0 left-1/3 hidden h-[360px] w-[360px] rounded-full md:block"
          style={{
            background:
              "radial-gradient(closest-side, rgb(139 92 246 / .1), transparent)",
          }}
        />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div className="text-center lg:text-left">

          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/5 px-4 py-2 text-xs text-purple-200">
            🚀 Sua presença online, no próximo nível
          </p>

          <h1
            className="animate-rise mt-7 font-display text-[3.3rem] font-bold leading-[1.05] tracking-tight sm:text-7xl lg:text-[5.5rem]"
            style={{
              background:
                "linear-gradient(100deg,#F3E8FF 0%,#C084FC 35%,#9333EA 70%,#E9D5FF 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: "drop-shadow(0 0 15px rgba(147,51,234,.5))",
              animationDelay: "100ms",
            }}
          >
            LINKFORGE
          </h1>

          <h2
            className="animate-rise mt-3 font-display text-3xl font-semibold tracking-tight sm:text-5xl"
            style={{ animationDelay: "180ms" }}
          >
            Crie. Conecte.{" "}
            <span className="text-forge">Venda.</span>
          </h2>

          <p
            className="animate-rise mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg lg:mx-0"
            style={{ animationDelay: "220ms" }}
          >
            A plataforma completa para criar páginas incríveis,
            divulgar seus produtos e serviços e transformar
            seus links em uma máquina de vendas.
          </p>

          <div
            className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start"
            style={{ animationDelay: "340ms" }}
          >
            <CtaLink
              href={HREF_CRIAR}
              className="btn btn-primary w-full sm:w-auto"
            >
              Criar minha página
              <Icon name="arrow" className="h-4 w-4" />
            </CtaLink>

            <a
              href="#demonstracao"
              className="btn btn-ghost w-full sm:w-auto"
            >
              Ver demonstração
            </a>
          </div>
        </div>

        <div className="animate-rise" style={{ animationDelay: "300ms" }}>
          <HeroStage />
        </div>
      </div>
    </section>
  );
}

/* ───────────── DEMONSTRAÇÃO ───────────── */

const TEMPLATES: {
  v: Variant;
  nome: string;
  desc: string;
}[] = [
  {
    v: "cafe",
    nome: "Vitrine",
    desc: "Escuro e acolhedor, ideal para alimentos e bebidas.",
  },
  {
    v: "vela",
    nome: "Minimal",
    desc: "Leve e elegante, para produtos artesanais e de design.",
  },
  {
    v: "treino",
    nome: "Impacto",
    desc: "Energia alta, para serviços, mentorias e infoprodutos.",
  },
];

export function Demo() {
  return (
    <section
      id="demonstracao"
      className="scroll-mt-20 border-t border-white/[0.06] py-20 md:py-28"
    >
      <SectionHead
        eyebrow="Demonstração"
        title={
          <>
            Um estilo para cada tipo de{" "}
            <span className="text-forge">negócio</span>
          </>
        }
      >
        Veja como suas páginas podem ficar. Telas ilustrativas dos modelos.
      </SectionHead>

      <div className="mx-auto mt-14 grid max-w-6xl justify-items-center gap-14 px-5 md:grid-cols-3 md:gap-4 md:px-4 lg:gap-10">
        {TEMPLATES.map((t, i) => (
          <Reveal
            key={t.v}
            delay={i * 120}
            className="flex flex-col items-center"
          >
            <div className="[perspective:1000px]">
              <div className="transition duration-500 ease-out hover:[transform:rotateY(-10deg)_rotateX(4deg)_translateY(-10px)]">
                <Phone variant={t.v} />
              </div>
            </div>

            <p className="mt-7 font-display text-lg font-semibold">
              Template {t.nome}
            </p>

            <p className="mt-1 max-w-[16rem] text-center text-sm text-white/55">
              {t.desc}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── COMO FUNCIONA ───────────── */

const STEPS: {
  icon: IconName;
  titulo: string;
  texto: string;
}[] = [
  {
    icon: "layout",
    titulo: "Escolha um template",
    texto: "Comece por um modelo pensado para vender no celular.",
  },
  {
    icon: "sliders",
    titulo: "Personalize sua página",
    texto: "Adicione produto, preço, fotos e seus botões de WhatsApp ou pagamento.",
  },
  {
    icon: "send",
    titulo: "Publique e compartilhe seu link",
    texto: "Divulgue o link da página no WhatsApp, Instagram e onde seus clientes estão.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className="scroll-mt-20 border-t border-white/[0.06] py-20 md:py-28"
    >
      <SectionHead
        eyebrow="Como funciona"
        title={
          <>
            Do zero ao link em{" "}
            <span className="text-forge">3 passos</span>
          </>
        }
      />

      <div className="mx-auto mt-14 grid max-w-6xl gap-5 px-5 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <Reveal key={s.titulo} delay={i * 110} className="h-full">
            <div className="card h-full p-7">
              <div className="flex items-start justify-between">
                <IconBox name={s.icon} />
                <span className="font-display text-5xl font-semibold text-white/[0.08]">
                  0{i + 1}
                </span>
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold">
                {s.titulo}
              </h3>

              <p className="mt-2 text-[15px] leading-relaxed text-white/60">
                {s.texto}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── RECURSOS ───────────── */

const RECURSOS: {
  icon: IconName;
  titulo: string;
  texto: string;
  wide?: boolean;
}[] = [
  {
    icon: "layout",
    titulo: "Templates profissionais",
    texto: "Modelos prontos e otimizados para celular, do minimalista ao ousado.",
    wide: true,
  },
  {
    icon: "sliders",
    titulo: "Personalização simples",
    texto: "Edite textos, cores, fotos e preços por formulário. Sem código.",
  },
  {
    icon: "chat",
    titulo: "Botões de WhatsApp",
    texto: "Leve o cliente direto para a conversa com você.",
  },
  {
    icon: "card",
    titulo: "Pagamento por Pix na sua página",
    texto: "O cliente paga por Pix sem sair do seu link e você vê a venda no painel assim que o pagamento é confirmado.",
  },
  {
    icon: "globe",
    titulo: "Publicação por link personalizado",
    texto: "Um endereço curto e fácil de lembrar para divulgar.",
  },
  {
    icon: "chart",
    titulo: "Estatísticas de visitas",
    texto: "Saiba quantas pessoas visitaram cada uma das suas páginas.",
  },
  {
    icon: "layers",
    titulo: "Gerenciamento das páginas",
    texto: "Crie, edite, publique e despublique tudo em um só painel.",
  },
];

export function Features() {
  return (
    <section
      id="recursos"
      className="scroll-mt-20 border-t border-white/[0.06] py-20 md:py-28"
    >
      <SectionHead
        eyebrow="Recursos"
        title={
          <>
            Tudo o que você precisa para{" "}
            <span className="text-forge">vender mais</span>
          </>
        }
      >
        Do primeiro modelo à primeira venda, tudo em um só lugar.
      </SectionHead>

      <div className="mx-auto mt-14 grid max-w-6xl gap-5 px-5 sm:grid-cols-2 lg:grid-cols-4">
        {RECURSOS.map((r, i) => (
          <Reveal
            key={r.titulo}
            delay={(i % 4) * 90}
            className={`h-full ${r.wide ? "sm:col-span-2" : ""}`}
          >
            <div className="card h-full p-7">
              <div className="flex items-start justify-between">
                <IconBox name={r.icon} />
              </div>

              <h3 className="mt-6 font-display text-lg font-semibold">
                {r.titulo}
              </h3>

              <p className="mt-2 text-[15px] leading-relaxed text-white/60">
                {r.texto}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── PLANOS ───────────── */

const FREE = [
  "Até 3 páginas",
  "Templates básicos",
  "Personalização das páginas",
  "Taxa de 10% por venda",
  "Estatísticas básicas",
];

const PRO = [
  "Até 20 páginas",
  "Todos os templates",
  "Remoção da marca LINKFORGE",
  "Taxa reduzida de 5% por venda",
  "Estatísticas ampliadas",
];

function Lista({ itens }: { itens: string[] }) {
  return (
    <ul className="mt-8 space-y-3.5 text-[15px] text-white/75">
      {itens.map((i) => (
        <li key={i} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-aqua/15 text-aqua">
            <Icon name="check" className="h-3 w-3" />
          </span>
          {i}
        </li>
      ))}
    </ul>
  );
}

export function Plans() {
  const destinoPro = "/login?modo=cadastro&redirect=%2Fdashboard%2Fassinatura";

  return (
    <section
      id="planos"
      className="scroll-mt-20 border-t border-white/[0.06] py-20 md:py-28"
    >
      <SectionHead
        eyebrow="Planos"
        title={
          <>
            Comece de graça.{" "}
            <span className="text-forge">Cresça quando quiser.</span>
          </>
        }
      >
        Escolha o plano ideal para o seu negócio.
      </SectionHead>

      <div className="mx-auto mt-14 grid max-w-4xl gap-6 px-5 md:grid-cols-2">
        <Reveal className="h-full">
          <div className="card flex h-full flex-col p-8">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">FREE</h3>

              <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                Plano gratuito
              </span>
            </div>

            <p className="mt-6 font-display text-5xl font-semibold">
              R$ 0
            </p>

            <Lista itens={FREE} />

            <div className="mt-auto pt-10">
              <CtaLink
                href={ROTAS.cadastro}
                className="btn btn-ghost w-full"
              >
                Começar gratuitamente
              </CtaLink>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className="h-full">
          <div
            className="h-full rounded-3xl p-px shadow-[0_30px_80px_-40px_rgba(255,100,80,0.55)] transition duration-500 hover:-translate-y-1.5"
            style={{
              background:
                "linear-gradient(160deg,#ffc56b,#ff4d8d 50%,rgb(255 255 255 / .08))",
            }}
          >
            <div className="flex h-full flex-col rounded-[calc(1.5rem-1px)] bg-ink-2 p-8">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold">
                  PRO
                </h3>

                <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold">
                  Mais completo
                </span>
              </div>

              <p className="mt-6 font-display text-5xl font-semibold">
                R$ 29,99
                <span className="ml-1 text-base font-normal text-white/50">
                  / 30 dias
                </span>
              </p>

              <Lista itens={PRO} />

              <div className="mt-auto pt-10">
                <CtaLink
                  href={destinoPro}
                  className="btn btn-primary w-full"
                >
                  Assinar Pro — R$ 29,99
                  <Icon name="arrow" className="h-4 w-4" />
                </CtaLink>

                <p className="mt-3 text-center text-xs text-white/40">
                  Pagamento via Pix. Ativação após confirmação.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── CTA FINAL ───────────── */

export function FinalCta() {
  return (
    <section id="comecar" className="scroll-mt-20 px-5 pb-24 pt-6 md:pb-32">
      <Reveal>
        <div
          className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 px-6 py-16 text-center md:py-24"
          style={{
            background:
              "linear-gradient(180deg,rgb(255 255 255 / .06),rgb(255 255 255 / .015))",
          }}
        >
          <div
            aria-hidden="true"
            className="animate-drift pointer-events-none absolute -top-40 left-1/2 -z-10 h-[420px] w-[620px] -translate-x-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, rgb(255 122 89 / .35), transparent)",
            }}
          />

          <h2 className="mx-auto max-w-3xl font-display text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
            Sua próxima venda começa com uma{" "}
            <span className="text-forge">página melhor.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-base text-white/65 sm:text-lg">
            Crie sua primeira página e apresente seus produtos de um jeito profissional.
          </p>

          <div className="mt-9 flex flex-col items-center">
            <CtaLink
              href={ROTAS.cadastro}
              className="btn btn-primary w-full sm:w-auto"
            >
              Começar gratuitamente
              <Icon name="arrow" className="h-4 w-4" />
            </CtaLink>

            {!ROTAS.cadastro && (
              <p className="mt-3 text-xs text-white/45">
                Cadastro abrirá em breve.
              </p>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────── FOOTER ───────────── */

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo />

          <p className="mt-3 max-w-xs text-sm text-white/50">
            Páginas profissionais de vendas para quem vende pelo WhatsApp.
          </p>
        </div>

        <nav
          aria-label="Rodapé"
          className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm text-white/60"
        >
          {NAV.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="transition hover:text-white"
            >
              {l.label}
            </a>
          ))}

          <a href="/termos" className="transition hover:text-white">
            Termos de Uso
          </a>

          <a href="/privacidade" className="transition hover:text-white">
            Política de Privacidade
          </a>

          <a
            href="mailto:linkforger01@gmail.com"
            className="transition hover:text-white"
          >
            Suporte e contato
          </a>
        </nav>
      </div>

      <p className="mx-auto mt-10 max-w-6xl px-5 text-xs text-white/40">
        © {new Date().getFullYear()} LINKFORGE. Todos os direitos reservados.
      </p>
    </footer>
  );
}
