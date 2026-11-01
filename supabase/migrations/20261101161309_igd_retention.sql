create extension if not exists pg_cron;
select cron.schedule('igd-retention-cleanup','17 3 * * *','select public.igd_cleanup()');
