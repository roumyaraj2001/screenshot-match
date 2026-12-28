create or replace function public.is_public_media(_url text)
returns boolean language sql stable security invoker set search_path = public as $$
  select exists (select 1 from public.media_items m where _url in (m.url, m.thumb_url, m.poster_url))
    or exists (select 1 from public.categories c where _url in (c.cover_url, c.service_image_url))
    or exists (select 1 from public.projects p where p.cover_url = _url)
    or exists (select 1 from public.testimonials t where t.photo_url = _url)
    or exists (select 1 from public.site_settings s where _url in (s.hero_image_url, s.about_image_url, s.showreel_url))
$$;
grant execute on function public.is_public_media(text) to anon, authenticated, service_role;