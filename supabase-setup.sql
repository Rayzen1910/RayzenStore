-- Run this SQL once in your Supabase Dashboard -> SQL Editor

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  developer text not null default 'Rayzen Studio',
  category text not null default 'Games',
  media jsonb not null default '["web"]'::jsonb,
  vercel_url text default '',
  github_url text default '',
  apk_url text default '',
  apk_size text default 'Web App',
  version text not null default '1.0.0',
  icon_url text default '',
  banner_url text default '',
  screenshots jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  description text default '',
  update_notes text default '',
  updated_at text default '',
  created_at bigint not null default (extract(epoch from now()) * 1000)::bigint
);

alter table public.apps add column if not exists update_notes text default '';
alter table public.apps add column if not exists updated_at text default '';

alter table public.apps enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.apps to anon, authenticated;

drop policy if exists "Allow public read/write on apps" on public.apps;
create policy "Allow public read/write on apps"
on public.apps for all
using (true)
with check (true);

-- Create public Storage bucket for logos, banners, screenshots, and APKs
insert into storage.buckets (id, name, public)
values ('rayzenstore', 'rayzenstore', true)
on conflict (id) do update set public = true;

drop policy if exists "Allow public read on rayzenstore bucket" on storage.objects;
create policy "Allow public read on rayzenstore bucket"
on storage.objects for select
using (bucket_id = 'rayzenstore');

drop policy if exists "Allow public insert on rayzenstore bucket" on storage.objects;
create policy "Allow public insert on rayzenstore bucket"
on storage.objects for insert
with check (bucket_id = 'rayzenstore');

drop policy if exists "Allow public update on rayzenstore bucket" on storage.objects;
create policy "Allow public update on rayzenstore bucket"
on storage.objects for update
using (bucket_id = 'rayzenstore')
with check (bucket_id = 'rayzenstore');

drop policy if exists "Allow public delete on rayzenstore bucket" on storage.objects;
create policy "Allow public delete on rayzenstore bucket"
on storage.objects for delete
using (bucket_id = 'rayzenstore');

notify pgrst, 'reload schema';
