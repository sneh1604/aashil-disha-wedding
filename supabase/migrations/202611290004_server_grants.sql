grant usage on schema public to service_role;

grant select, insert, update, delete on table public.events to service_role;
grant select, insert, update, delete on table public.photos to service_role;
grant select, insert, update, delete on table public.photo_reactions to service_role;
grant select, insert, update, delete on table public.photo_reports to service_role;
grant select, insert, update, delete on table public.upload_batches to service_role;
