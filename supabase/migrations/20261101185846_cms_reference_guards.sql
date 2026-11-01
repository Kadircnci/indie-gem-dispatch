create or replace function public.igd_cms_command(command text,args jsonb,actor uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare d public.igd_cms_documents; r uuid;v integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('igd_cms_mutation'));
 if command='settings_save' then
  update public.igd_cms_settings set payload=args->'payload',version=version+1,updated_at=now() where singleton and version=(args->>'version')::int returning version into v;
  if not found then raise exception 'revision_conflict';end if;
 elsif command='settings_publish' then
  update public.igd_cms_settings set live_payload=payload,version=version+1,updated_at=now() where singleton and version=(args->>'version')::int returning version into v;
  if not found then raise exception 'revision_conflict';end if;r:=public.igd_cms_snapshot();
 elsif command='save' then
  if args->>'id' is null then
   insert into public.igd_cms_documents(kind,slug,payload) values(args->>'kind',args->>'slug',args->'payload') returning * into d;
  else
   select * into d from public.igd_cms_documents where id=(args->>'id')::uuid for update;
   if not found or d.version<>(args->>'version')::int then raise exception 'revision_conflict';end if;
   if d.slug<>args->>'slug' or d.kind<>args->>'kind' then raise exception 'immutable_slug';end if;
   update public.igd_cms_documents set payload=args->'payload',version=version+1,updated_at=now(),archived=false where id=d.id returning * into d;
  end if;
 else
  select * into d from public.igd_cms_documents where id=(args->>'id')::uuid for update;
  if not found or d.version<>(args->>'version')::int then raise exception 'revision_conflict';end if;
  if command='publish' then
   if d.kind='news' and not exists(select 1 from public.igd_cms_documents g where g.kind='game' and g.slug=d.payload->>'game' and g.live_payload is not null and not g.archived) then raise exception 'game_not_published';end if;
   if d.kind='guide' and exists(select 1 from jsonb_array_elements_text(coalesce(d.payload->'relatedGames','[]')) s where not exists(select 1 from public.igd_cms_documents g where g.kind='game' and g.slug=s.value and g.live_payload is not null and not g.archived)) then raise exception 'game_not_published';end if;
   update public.igd_cms_documents set live_payload=payload,published_at=now(),archived=false,version=version+1,updated_at=now() where id=d.id returning * into d;
   r:=public.igd_cms_snapshot();
  elsif command='unpublish' then
   if d.kind='game' and exists(select 1 from public.igd_cms_documents a where a.live_payload is not null and not a.archived and ((a.kind='news' and a.live_payload->>'game'=d.slug) or (a.kind='guide' and coalesce(a.live_payload->'relatedGames','[]') ? d.slug))) then raise exception 'game_is_referenced';end if;
   update public.igd_cms_documents set live_payload=null,version=version+1,updated_at=now() where id=d.id returning * into d;r:=public.igd_cms_snapshot();
  elsif command='archive' then
   if d.live_payload is not null then raise exception 'unpublish_first';end if;
   update public.igd_cms_documents set archived=true,version=version+1,updated_at=now() where id=d.id returning * into d;
  else raise exception 'unknown_command';end if;
 end if;
 if d.id is not null then insert into public.igd_cms_revisions(document_id,version,payload,operation,actor) values(d.id,d.version,d.payload,command,actor);end if;
 insert into public.igd_cms_audit(actor,action,target,detail) values(actor,command,coalesce(d.id::text,'settings'),jsonb_build_object('version',coalesce(d.version,v),'revision',r));
 return jsonb_build_object('document',case when d.id is not null then to_jsonb(d) else null end,'version',coalesce(d.version,v),'revision',r);
end $$;
