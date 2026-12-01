create table if not exists public.leads_live (
  id bigserial primary key,
  lead_id text unique not null,
  nome text not null,
  email text not null,
  whatsapp text not null,
  source text,
  utm jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_live_created_at on public.leads_live (created_at desc);
create index if not exists idx_leads_live_email on public.leads_live (email);

alter table public.leads_live enable row level security;
