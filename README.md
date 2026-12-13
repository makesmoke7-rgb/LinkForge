# LINKFORGE Atualizado

Plataforma SaaS para criar páginas profissionais de vendas (Brasil, foco em WhatsApp).

Stack: Next.js (App Router) + TypeScript + Tailwind CSS + Supabase, hospedado na Vercel.

## Rodar localmente

1. `npm install`
2. Copie `.env.example` para `.env.local` e preencha as chaves do Supabase
3. `npm run dev`

## Variáveis de ambiente

Veja `.env.example`. Segredos nunca vão para o repositório.

## Autenticação (Supabase Auth)

- `/login`: entrar e criar conta (e-mail e senha). `/login?modo=cadastro` abre na aba "Criar conta".
- `/dashboard`: área protegida. Sem sessão, redireciona para `/login`.
- `/auth/callback`: recebe o link de confirmação de e-mail.
- `proxy.ts`: atualiza a sessão e protege as rotas (Next.js 16).

No Supabase (Authentication → URL Configuration):
- Site URL: a URL de produção (ex.: `https://seu-projeto.vercel.app`)
- Redirect URLs: `https://seu-projeto.vercel.app/auth/callback` e `http://localhost:3000/auth/callback`
