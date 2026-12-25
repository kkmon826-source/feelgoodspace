-- FeelGoodSpace projects, private room images, and credit helpers
-- Paste this into the Supabase SQL Editor and run it once.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  style text not null,
  status text not null default 'processing'
    check (status in ('processing', 'completed', 'failed')),
  original_path text,
  result_path text,
  width integer,
  height integer,
  aspect_ratio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_created_at_idx
  on public.projects (user_id, created_at desc);

alter table public.projects enable row level security;

revoke all on table public.projects from anon, authenticated;
grant select on table public.projects to authenticated;

drop policy if exists "Users can read own projects" on public.projects;
create policy "Users can read own projects"
  on public.projects
  for select
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.set_projects_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row
  execute procedure public.set_projects_updated_at();

create or replace function public.deduct_account_credit(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  remaining integer;
begin
  update public.profiles
  set credits = credits - 1
  where id = p_user_id
    and credits >= 1
  returning credits into remaining;

  if remaining is null then
    return -1;
  end if;

  return remaining;
end;
$$;

create or replace function public.refund_account_credit(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  remaining integer;
begin
  update public.profiles
  set credits = credits + 1
  where id = p_user_id
  returning credits into remaining;

  return coalesce(remaining, 0);
end;
$$;

revoke all on function public.deduct_account_credit(uuid) from public, anon, authenticated;
revoke all on function public.refund_account_credit(uuid) from public, anon, authenticated;
grant execute on function public.deduct_account_credit(uuid) to service_role;
grant execute on function public.refund_account_credit(uuid) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'room-images',
  'room-images',
  false,
  12582912,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can read own room images" on storage.objects;
create policy "Users can read own room images"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'room-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can upload own room images" on storage.objects;
create policy "Users can upload own room images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'room-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own room images" on storage.objects;
create policy "Users can update own room images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'room-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'room-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own room images" on storage.objects;
create policy "Users can delete own room images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'room-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
