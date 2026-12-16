-- ============================================================
-- Controle Vovô — esquema do banco de dados (Neon / Postgres)
-- Rode este arquivo no SQL Editor do Neon (uma única vez).
-- ============================================================

-- Serviços (editáveis: nome + valor por dia + cor)
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  daily_value numeric(10, 2) not null default 0,
  color text not null default '#2563eb',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Um registro = um dia em que um serviço foi prestado.
-- "on delete restrict": um serviço com dias marcados não pode ser apagado
-- (o app só marca como active = false), para nunca perder o histórico.
create table if not exists service_entries (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services(id) on delete restrict,
  entry_date date not null,
  created_at timestamptz not null default now(),
  unique (service_id, entry_date)
);

-- Configurações gerais (linha única)
create table if not exists app_settings (
  id int primary key default 1,
  num_people int not null default 4,
  constraint single_row check (id = 1)
);

-- Dados iniciais
insert into app_settings (id, num_people)
  values (1, 4)
  on conflict (id) do nothing;

-- Serviços de exemplo: só entram se a tabela estiver vazia (pule esta parte
-- se for importar os dados antigos do Supabase).
insert into services (name, daily_value, color)
  select * from (values
    ('Cuidadora', 0, '#2563eb'),
    ('Fisioterapia', 0, '#16a34a')
  ) as v(name, daily_value, color)
  where not exists (select 1 from services);

-- O acesso ao banco é feito só pelo servidor (Server Actions do Next.js),
-- com a DATABASE_URL, então não há políticas de RLS como no Supabase.
