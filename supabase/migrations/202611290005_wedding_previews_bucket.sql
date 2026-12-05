insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-previews',
  'wedding-previews',
  true,
  10485760,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  name = excluded.name,
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public previews are readable" on storage.objects;
create policy "Public previews are readable"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'wedding-previews');
