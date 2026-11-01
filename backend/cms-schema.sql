create schema if not exists igd_private;
revoke all on schema igd_private from public,anon,authenticated;
grant usage on schema igd_private to service_role;
create table public.igd_owner (singleton boolean primary key default true check(singleton),user_id uuid not null unique references auth.users(id),email text not null unique,created_at timestamptz not null default now());
insert into public.igd_owner(user_id,email) select id,lower(email) from auth.users where lower(email)='kadircncii@gmail.com' and email_confirmed_at is not null;
create table public.igd_cms_documents(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('game','news','guide')),slug text not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),payload jsonb not null,live_payload jsonb,version integer not null default 1,archived boolean not null default false,updated_at timestamptz not null default now(),created_at timestamptz not null default now(),published_at timestamptz,unique(kind,slug),check(octet_length(payload::text)<=60000));
create index igd_cms_documents_updated on public.igd_cms_documents(updated_at desc);
create table public.igd_cms_revisions(id bigint generated always as identity primary key,document_id uuid not null references public.igd_cms_documents(id),version integer not null,payload jsonb not null,operation text not null,actor uuid,created_at timestamptz not null default now());
create index igd_cms_revisions_document on public.igd_cms_revisions(document_id,id desc);
create table public.igd_cms_audit(id bigint generated always as identity primary key,actor uuid,action text not null,target text,detail jsonb not null default '{}',created_at timestamptz not null default now());
create index igd_cms_audit_created on public.igd_cms_audit(created_at desc);
create table public.igd_cms_settings(singleton boolean primary key default true check(singleton),payload jsonb not null default '{}',live_payload jsonb not null default '{}',assets jsonb not null default '{}',version integer not null default 1,updated_at timestamptz not null default now());
insert into public.igd_cms_settings default values;
create table public.igd_public_snapshot(singleton boolean primary key default true check(singleton),revision uuid not null default gen_random_uuid(),data jsonb not null,published_at timestamptz not null default now());
create table public.igd_cms_publish_runs(id uuid primary key default gen_random_uuid(),revision uuid not null,state text not null default 'requested',job_id text,error text,created_at timestamptz not null default now());
create table public.igd_cms_media(id uuid primary key default gen_random_uuid(),path text not null unique,url text not null,alt text not null,credit text not null,bytes integer not null,mime text not null,actor uuid not null,created_at timestamptz not null default now());
create index igd_cms_media_created on public.igd_cms_media(created_at desc);
do $$ declare t text;begin foreach t in array array['igd_owner','igd_cms_documents','igd_cms_revisions','igd_cms_audit','igd_cms_settings','igd_public_snapshot','igd_cms_publish_runs','igd_cms_media'] loop execute format('alter table public.%I enable row level security',t);execute format('revoke all on public.%I from public,anon,authenticated',t);execute format('grant all on public.%I to service_role',t);end loop;end $$;
grant usage,select on sequence public.igd_cms_revisions_id_seq,public.igd_cms_audit_id_seq to service_role;

create function igd_private.session_active(u uuid,s uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from auth.sessions where id=s and user_id=u and (not_after is null or not_after>now())) $$;
revoke all on function igd_private.session_active(uuid,uuid) from public,anon,authenticated;
grant execute on function igd_private.session_active(uuid,uuid) to service_role;
create function public.igd_cms_authorize(p_user uuid,p_session uuid) returns boolean language sql stable security invoker set search_path='' as $$ select exists(select 1 from public.igd_owner where user_id=p_user) and igd_private.session_active(p_user,p_session) $$;
revoke all on function public.igd_cms_authorize(uuid,uuid) from public,anon,authenticated;
grant execute on function public.igd_cms_authorize(uuid,uuid) to service_role;

create function public.igd_cms_snapshot() returns uuid language plpgsql security invoker set search_path='' as $$
declare r uuid:=gen_random_uuid();d jsonb;
begin
 select jsonb_build_object(
 'games',coalesce((select jsonb_agg(live_payload order by slug) from public.igd_cms_documents where kind='game' and live_payload is not null and not archived),'[]'),
 'news',coalesce((select jsonb_agg(live_payload order by live_payload->>'published' desc) from public.igd_cms_documents where kind='news' and live_payload is not null and not archived),'[]'),
 'articles',coalesce((select jsonb_agg(live_payload order by slug) from public.igd_cms_documents where kind='guide' and live_payload is not null and not archived),'[]'),
 'settings',(select live_payload from public.igd_cms_settings where singleton),
 'artwork',coalesce((select jsonb_object_agg(d.slug,coalesce(s.assets->d.slug,'{}'::jsonb)||jsonb_build_object('src',coalesce(nullif(d.live_payload->>'cardImage',''),s.assets->d.slug->>'src','/assets/gem.svg'),'alt',coalesce(nullif(d.live_payload->>'cardImageAlt',''),s.assets->d.slug->>'alt',d.live_payload->>'title'),'source',d.live_payload->>'source')) from public.igd_cms_documents d cross join public.igd_cms_settings s where d.kind='game' and d.live_payload is not null and not d.archived and s.singleton),'{}')) into d;
 insert into public.igd_public_snapshot(singleton,revision,data) values(true,r,d) on conflict(singleton) do update set revision=excluded.revision,data=excluded.data,published_at=now();
 return r;
end $$;
revoke all on function public.igd_cms_snapshot() from public,anon,authenticated;
grant execute on function public.igd_cms_snapshot() to service_role;

create function public.igd_cms_command(command text,args jsonb,actor uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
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
revoke all on function public.igd_cms_command(text,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.igd_cms_command(text,jsonb,uuid) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('editorial-media','editorial-media',true,3145728,array['image/jpeg','image/png','image/webp']);
-- Bucket reads are public for website artwork; no anon/authenticated write policies.
