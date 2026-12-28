create type public.app_role as enum ('admin');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- single-use owner setup codes; only hashes are stored, no client access
create table public.owner_setup_codes (
  code_hash text primary key,
  used_at timestamptz,
  used_by uuid
);
grant all on public.owner_setup_codes to service_role;
alter table public.owner_setup_codes enable row level security;

create or replace function public.claim_studio_ownership(_code text)
returns boolean language plpgsql security definer set search_path = public as $$
declare _uid uuid := auth.uid();
begin
  if _uid is null or _code is null then return false; end if;
  update public.owner_setup_codes set used_at = now(), used_by = _uid
   where code_hash = encode(sha256(convert_to(upper(trim(_code)), 'UTF8')), 'hex') and used_at is null;
  if not found then return false; end if;
  insert into public.user_roles (user_id, role) values (_uid, 'admin') on conflict do nothing;
  return true;
end $$;
revoke execute on function public.claim_studio_ownership(text) from public, anon;
grant execute on function public.claim_studio_ownership(text) to authenticated;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  cover_url text not null default '',
  service_title text not null default '',
  service_blurb text not null default '',
  service_points text[] not null default '{}',
  service_image_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  slug text not null unique,
  title text not null,
  description text not null default '',
  year integer not null default 2026,
  cover_url text not null default '',
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index projects_category_idx on public.projects (category_id, sort_order);
create table public.media_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  kind text not null default 'photo' check (kind in ('photo','video')),
  title text not null default '',
  description text not null default '',
  url text not null,
  thumb_url text,
  poster_url text,
  width integer,
  height integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index media_items_category_idx on public.media_items (category_id, sort_order, created_at desc);
create index media_items_project_idx on public.media_items (project_id);
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  project_category text not null default '',
  quote text not null,
  photo_url text not null default '',
  is_sample boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp text not null default '',
  instagram_url text not null default '',
  instagram_url_2 text not null default '',
  facebook_url text not null default '',
  youtube_url text not null default '',
  hero_image_url text not null default '',
  about_image_url text not null default '',
  showreel_url text not null default '',
  about_text text not null default '',
  events_count text not null default '',
  clients_count text not null default '',
  videos_count text not null default '',
  updated_at timestamptz not null default now()
);
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  project_type text not null,
  event_date date,
  message text not null,
  status text not null default 'new' check (status in ('new','read','archived')),
  created_at timestamptz not null default now()
);
create index enquiries_created_idx on public.enquiries (created_at desc);

grant select on public.categories, public.projects, public.media_items, public.testimonials, public.site_settings to anon;
grant select, insert, update, delete on public.categories, public.projects, public.media_items, public.testimonials, public.site_settings to authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant all on public.categories, public.projects, public.media_items, public.testimonials, public.site_settings, public.enquiries to service_role;

alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.media_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_settings enable row level security;
alter table public.enquiries enable row level security;

create policy "Public read" on public.categories for select to anon, authenticated using (true);
create policy "Public read" on public.testimonials for select to anon, authenticated using (true);
create policy "Public read" on public.site_settings for select to anon, authenticated using (true);
create policy "Public read published" on public.projects for select to anon using (published);
create policy "Read published or owner" on public.projects for select to authenticated using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Public read visible" on public.media_items for select to anon using (project_id is null or project_id in (select id from public.projects where published));
create policy "Read visible or owner" on public.media_items for select to authenticated using (project_id is null or project_id in (select id from public.projects where published) or (select public.has_role((select auth.uid()), 'admin')));

do $$
declare t text;
begin
  foreach t in array array['categories','projects','media_items','testimonials','site_settings'] loop
    execute format('create policy "Owner insert" on public.%I for insert to authenticated with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Owner update" on public.%I for update to authenticated using ((select public.has_role((select auth.uid()), ''admin''))) with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Owner delete" on public.%I for delete to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
end $$;
create policy "Owner read" on public.enquiries for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner update" on public.enquiries for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner delete" on public.enquiries for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Owner reads media files" on storage.objects for select to authenticated using (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner uploads media files" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner updates media files" on storage.objects for update to authenticated using (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin'))) with check (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner deletes media files" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));