-- Notas pessoais da Bíblia Reformada (opcional). Execute no SQL Editor do Supabase.
create table if not exists public.notes (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  ref text not null,          -- ex.: "Jhn.3.16-18" ou "Jhn.3"
  book text not null,         -- código do livro (Gen, Exo, ..., Jhn)
  chapter int not null,
  v_start int,
  v_end int,
  text text not null default '',
  updated_at timestamptz not null default now()
);
create index if not exists notes_user_book_idx on public.notes (user_id, book, chapter);

alter table public.notes enable row level security;
create policy "dono lê"     on public.notes for select using (auth.uid() = user_id);
create policy "dono insere" on public.notes for insert with check (auth.uid() = user_id);
create policy "dono altera" on public.notes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "dono apaga"  on public.notes for delete using (auth.uid() = user_id);

-- Destaques de versículos
create table if not exists public.highlights (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  ref text not null,   -- "Jhn.3.16"
  color text not null,
  primary key (user_id, ref)
);
alter table public.highlights enable row level security;
create policy "dono gerencia destaques" on public.highlights for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Progresso dos planos de leitura
create table if not exists public.plan_progress (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  plan_id text not null,
  start date not null,
  done int[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, plan_id)
);
alter table public.plan_progress enable row level security;
create policy "dono gerencia planos" on public.plan_progress for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Conversas com o Knox (assistente de estudo)
create table if not exists public.knox_conversations (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  passage text not null,
  book text not null,
  chapter int not null,
  v_start int not null,
  v_end int not null,
  title text not null default '',
  mode text not null default 'normal',
  messages jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
create index if not exists knox_conversations_user_idx on public.knox_conversations (user_id, updated_at desc);
alter table public.knox_conversations enable row level security;
create policy "dono gerencia conversas" on public.knox_conversations for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
