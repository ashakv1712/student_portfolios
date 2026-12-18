-- =====================================================================
-- Student Showcase: database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.
-- =====================================================================

-- ---------- Tables ---------------------------------------------------

create table if not exists public.students (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  headline    text,                       -- e.g. "Grade 7, Python track"
  bio         text,
  avatar_url  text,
  listed      boolean not null default true,  -- show on the home page directory
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students(id) on delete cascade,
  title       text not null,
  slug        text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  summary     text,                       -- one line, shown on the card
  description text,                       -- longer write-up, shown on the project page
  image_url   text,                       -- screenshot (Supabase Storage public URL)
  live_url    text,                       -- "view" link (Scratch, Replit, Vercel, etc.)
  github_url  text,
  tags        text[] not null default '{}',
  position    integer not null default 0, -- lower numbers show first
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (student_id, slug)
);

create index if not exists projects_student_idx on public.projects (student_id, position);

-- Who is allowed to edit. Add your own user id here after you create your login.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ---------- updated_at trigger ----------------------------------------

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists students_touch on public.students;
create trigger students_touch before update on public.students
  for each row execute function public.touch_updated_at();

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

-- ---------- Admin check -----------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Row Level Security ----------------------------------------
-- Anyone can READ students and projects (portfolio pages are public).
-- Only admins can create, edit or delete.

alter table public.students enable row level security;
alter table public.projects enable row level security;
alter table public.admins   enable row level security;

drop policy if exists "Public can read students" on public.students;
create policy "Public can read students" on public.students
  for select using (true);

drop policy if exists "Admins manage students" on public.students;
create policy "Admins manage students" on public.students
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects" on public.projects
  for select using (true);

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can see admin list" on public.admins;
create policy "Admins can see admin list" on public.admins
  for select to authenticated using (public.is_admin());

-- ---------- Storage bucket for screenshots and photos ------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880,
        array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images" on storage.objects
  for select using (bucket_id = 'portfolio');

drop policy if exists "Admins upload portfolio images" on storage.objects;
create policy "Admins upload portfolio images" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "Admins update portfolio images" on storage.objects;
create policy "Admins update portfolio images" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "Admins delete portfolio images" on storage.objects;
create policy "Admins delete portfolio images" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and public.is_admin());
