create function igd_private.deploy_hook() returns text language sql stable security definer set search_path='' as $$ select decrypted_secret from vault.decrypted_secrets where name='igd_cms_vercel_hook' limit 1 $$;
revoke all on function igd_private.deploy_hook() from public,anon,authenticated;
grant execute on function igd_private.deploy_hook() to service_role;
create function public.igd_cms_deploy_hook() returns text language sql stable security invoker set search_path='' as $$ select igd_private.deploy_hook() $$;
revoke all on function public.igd_cms_deploy_hook() from public,anon,authenticated;
grant execute on function public.igd_cms_deploy_hook() to service_role;
