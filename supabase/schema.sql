create extension if not exists "pgcrypto";

create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text not null,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.chamados (
  id uuid primary key default gen_random_uuid(),
  protocolo text not null unique,
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  descricao text not null,
  categoria text not null default 'outro',
  imagem_url text,
  latitude double precision,
  longitude double precision,
  localizacao_texto text,
  status text not null default 'aberto' check (status in ('aberto', 'em_andamento', 'resolvido')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists chamados_status_idx on public.chamados(status);
create index if not exists chamados_created_at_idx on public.chamados(created_at desc);

grant usage on schema public to anon, authenticated, service_role;
grant all on table public.usuarios to anon, authenticated, service_role;
grant all on table public.chamados to anon, authenticated, service_role;

alter table public.chamados add column if not exists latitude double precision;
alter table public.chamados add column if not exists longitude double precision;
alter table public.chamados add column if not exists localizacao_texto text;

insert into storage.buckets (id, name, public)
values ('chamados', 'chamados', true)
on conflict (id) do update set public = true;

drop policy if exists "Permitir leitura publica das imagens" on storage.objects;
create policy "Permitir leitura publica das imagens"
on storage.objects for select
using (bucket_id = 'chamados');

drop policy if exists "Permitir upload autenticado por service role" on storage.objects;
create policy "Permitir upload autenticado por service role"
on storage.objects for insert
with check (bucket_id = 'chamados');
