create table public.igd_reviewers(email text primary key);
insert into public.igd_reviewers values ('kadircncii@gmail.com');
create table public.igd_submissions (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 game text not null, studio text not null, email text not null, url text not null, genre text not null,
 description text not null, release_status text not null, trailer text, press text,
 status text not null default 'new' check(status in ('new','reviewed','shortlisted','declined','archived')),
 notes text not null default '', updated_at timestamptz not null default now()
);
create index on public.igd_submissions(created_at desc);
create table public.igd_quotas(bucket text primary key,n integer not null,expires_at timestamptz not null);
create index on public.igd_quotas(expires_at);
create table public.igd_challenges(id text primary key,expires_at timestamptz not null);
create table public.igd_events(day date not null default current_date,event text not null,slug text not null,n bigint not null default 1,primary key(day,event,slug));
alter table public.igd_reviewers enable row level security;
alter table public.igd_submissions enable row level security;
alter table public.igd_quotas enable row level security;
alter table public.igd_challenges enable row level security;
alter table public.igd_events enable row level security;
revoke all on public.igd_reviewers,public.igd_submissions,public.igd_quotas,public.igd_challenges,public.igd_events from anon,authenticated;
grant all on public.igd_reviewers,public.igd_submissions,public.igd_quotas,public.igd_challenges,public.igd_events to service_role;
create function public.igd_take_quota(k text,lim integer,expiry timestamptz) returns boolean language plpgsql security invoker set search_path='' as $$
declare count_now integer;
begin
 insert into public.igd_quotas(bucket,n,expires_at) values(k,1,expiry)
 on conflict(bucket) do update set n=public.igd_quotas.n+1 returning n into count_now;
 return count_now<=lim;
end;$$;
create function public.igd_submit(p jsonb,ip text,challenge text) returns uuid language plpgsql security invoker set search_path='' as $$
declare sid uuid; begin
 if not public.igd_take_quota('submit:'||ip||':'||to_char(now(),'YYYYMMDDHH24'),3,now()+interval '2 hours') then raise exception 'rate_limit'; end if;
 if not public.igd_take_quota('submit:global:'||current_date,200,now()+interval '2 days') then raise exception 'rate_limit'; end if;
 insert into public.igd_challenges values(challenge,now()+interval '15 minutes');
 insert into public.igd_submissions(game,studio,email,url,genre,description,release_status,trailer,press)
 values(p->>'game',p->>'studio',p->>'email',p->>'url',p->>'genre',p->>'description',p->>'release_status',p->>'trailer',p->>'press') returning id into sid;
 insert into public.igd_events(day,event,slug) values(current_date,'submission_saved','all') on conflict(day,event,slug) do update set n=public.igd_events.n+1;
 return sid;
end;$$;
create function public.igd_record_event(ip text,ename text,eslug text) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if not public.igd_take_quota('event:'||ip||':'||to_char(now(),'YYYYMMDDHH24MI'),30,now()+interval '2 minutes') then return false; end if;
 if not public.igd_take_quota('event:global:'||current_date,20000,now()+interval '2 days') then return false; end if;
 insert into public.igd_events(day,event,slug) values(current_date,ename,eslug) on conflict(day,event,slug) do update set n=public.igd_events.n+1;
 return true;
end;$$;
create function public.igd_cleanup() returns void language plpgsql security invoker set search_path='' as $$
begin
 delete from public.igd_submissions where created_at<now()-interval '90 days';
 delete from public.igd_quotas where expires_at<now();
 delete from public.igd_challenges where expires_at<now();
 delete from public.igd_events where day<current_date-interval '90 days';
end;$$;
revoke execute on function public.igd_take_quota(text,integer,timestamptz),public.igd_submit(jsonb,text,text),public.igd_record_event(text,text,text),public.igd_cleanup() from public,anon,authenticated;
grant execute on function public.igd_take_quota(text,integer,timestamptz),public.igd_submit(jsonb,text,text),public.igd_record_event(text,text,text),public.igd_cleanup() to service_role;
