-- Avisos de venda no celular (push).
-- Onde executar: Supabase -> SQL Editor -> New query -> colar tudo -> Run.
-- Pode executar mais de uma vez sem problema.

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_id_idx
  on public.push_subscriptions (user_id);

-- RLS ligada e SEM políticas: ninguém acessa pelo navegador.
-- Só o servidor do LINKFORGE (chave de serviço) lê e grava nesta tabela.
alter table public.push_subscriptions enable row level security;
