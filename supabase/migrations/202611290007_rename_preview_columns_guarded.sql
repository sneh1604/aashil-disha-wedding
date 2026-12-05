do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'photos' and column_name = 'r2_key'
  ) then
    alter table public.photos rename column r2_key to preview_key;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'photos' and column_name = 'r2_public_url'
  ) then
    alter table public.photos rename column r2_public_url to preview_url;
  end if;
end $$;
