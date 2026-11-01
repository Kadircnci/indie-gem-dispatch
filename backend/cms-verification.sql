begin;
do $$
declare result jsonb;d jsonb;v integer;original uuid;bad boolean:=false;game public.igd_cms_documents;
begin
 if (select count(*) from public.igd_owner)<>1 then raise exception 'owner_count';end if;
 if has_table_privilege('anon','public.igd_cms_documents','select') or has_table_privilege('authenticated','public.igd_cms_documents','select') then raise exception 'private_table_exposed';end if;
 if has_function_privilege('anon','public.igd_cms_command(text,jsonb,uuid)','execute') or has_function_privilege('authenticated','public.igd_cms_deploy_hook()','execute') then raise exception 'privileged_rpc_exposed';end if;
 if public.igd_cms_authorize(gen_random_uuid(),gen_random_uuid()) then raise exception 'owner_guard';end if;
 select revision into original from public.igd_public_snapshot;
 result:=public.igd_cms_command('save',jsonb_build_object('kind','guide','slug','qa-'||gen_random_uuid()::text,'payload',jsonb_build_object('title','Transactional CMS verification','description','Private test; rolled back','sections','[]'::jsonb)),null);
 d:=result->'document';
 begin perform public.igd_cms_command('save',jsonb_build_object('id',d->>'id','kind','guide','slug',d->>'slug','payload',d->'payload','version',0),null);exception when others then if sqlerrm like '%revision_conflict%' then bad:=true;else raise;end if;end;
 if not bad then raise exception 'stale_version_accepted';end if;
 result:=public.igd_cms_command('publish',jsonb_build_object('id',d->>'id','version',(d->>'version')::int),null);d:=result->'document';
 if result->>'revision' is null or result->>'revision'=original::text then raise exception 'snapshot_not_rebuilt';end if;
 result:=public.igd_cms_command('unpublish',jsonb_build_object('id',d->>'id','version',(d->>'version')::int),null);d:=result->'document';
 if d->'live_payload'<>'null'::jsonb then raise exception 'unpublish_failed';end if;
 result:=public.igd_cms_command('archive',jsonb_build_object('id',d->>'id','version',(d->>'version')::int),null);
 if not (result->'document'->>'archived')::boolean then raise exception 'archive_failed';end if;
 select * into game from public.igd_cms_documents where kind='game' and slug='fofumia';bad:=false;
 begin perform public.igd_cms_command('unpublish',jsonb_build_object('id',game.id,'version',game.version),null);exception when others then if sqlerrm like '%game_is_referenced%' then bad:=true;else raise;end if;end;
 if not bad then raise exception 'broken_reference_accepted';end if;
end $$;
rollback;
select 'Owner isolation, private grants, optimistic edits, release snapshots, unpublish/archive and reference guards passed; all test mutations rolled back.' as verification;
