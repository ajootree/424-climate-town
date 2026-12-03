-- Only game-specific objects. Existing education tables and Auth settings are unchanged.
create table public.ct_players (
 user_id uuid primary key references auth.users(id) on delete cascade,
 school_office text not null check (school_office ~ '^[A-Z][0-9]{2}$'),
 school_code text not null check (school_code ~ '^[0-9]{6,10}$'),
 school_name text not null, school_region text not null,
 nickname text not null check (char_length(nickname) between 2 and 8),
 nickname_key text not null,
 created_at timestamptz not null default now(),
 unique(school_office,school_code,nickname_key)
);
create table public.ct_saves (
 user_id uuid primary key references public.ct_players(user_id) on delete cascade,
 state jsonb not null check (jsonb_typeof(state)='object' and state->>'version'='1' and octet_length(state::text)<=262144),
 revision integer not null default 1 check (revision>0),
 updated_at timestamptz not null default now()
);
create table public.ct_rate_buckets (
 bucket_key text primary key, hits integer not null, expires_at timestamptz not null
);
create index ct_rate_expiry_idx on public.ct_rate_buckets(expires_at);
alter table public.ct_players enable row level security;
alter table public.ct_saves enable row level security;
alter table public.ct_rate_buckets enable row level security;
revoke all on public.ct_players,public.ct_saves,public.ct_rate_buckets from public,anon,authenticated;
grant all on public.ct_players,public.ct_saves,public.ct_rate_buckets to service_role;
grant select on public.ct_players to authenticated;
grant select,insert,update on public.ct_saves to authenticated;
create policy ct_player_owner on public.ct_players for select to authenticated using ((select auth.uid())=user_id);
create policy ct_save_read on public.ct_saves for select to authenticated using ((select auth.uid())=user_id);
create policy ct_save_create on public.ct_saves for insert to authenticated with check ((select auth.uid())=user_id);
create policy ct_save_update on public.ct_saves for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create function public.ct_take_rate(p_key text,p_limit integer,p_seconds integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; k text;
begin
 if p_limit<1 or p_limit>1000 or p_seconds<1 or p_seconds>86400 or length(p_key)>200 then return false; end if;
 k:=p_key||':'||floor(extract(epoch from now())/p_seconds)::text;
 insert into public.ct_rate_buckets(bucket_key,hits,expires_at) values(k,1,now()+make_interval(secs=>p_seconds*2))
 on conflict(bucket_key) do update set hits=public.ct_rate_buckets.hits+1 returning hits into n;
 delete from public.ct_rate_buckets where expires_at<now();
 return n<=p_limit;
end $$;
revoke all on function public.ct_take_rate(text,integer,integer) from public,anon,authenticated;
grant execute on function public.ct_take_rate(text,integer,integer) to service_role;
create function public.ct_save_checkpoint(p_state jsonb,p_revision integer)
returns table(revision integer,updated_at timestamptz) language plpgsql security invoker set search_path='' as $$
declare uid uuid; nick text;
begin
 uid:=auth.uid();
 select nickname into nick from public.ct_players where user_id=uid;
 if uid is null or nick is null then raise exception 'unauthorized' using errcode='42501'; end if;
 if jsonb_typeof(p_state)<>'object' or p_state->>'version'<>'1' or octet_length(p_state::text)>262144 or p_revision<0 then raise exception 'invalid save' using errcode='22023'; end if;
 p_state:=jsonb_set(p_state,'{playerName}',to_jsonb(nick));
 return query insert into public.ct_saves as target(user_id,state,revision) values(uid,p_state,1)
 on conflict(user_id) do update set state=excluded.state,revision=target.revision+1,updated_at=now() where target.revision=p_revision
 returning target.revision,target.updated_at;
 if not found then raise exception 'newer save exists' using errcode='PT409'; end if;
end $$;
revoke all on function public.ct_save_checkpoint(jsonb,integer) from public,anon;
grant execute on function public.ct_save_checkpoint(jsonb,integer) to authenticated;

-- Stable game-specific HMAC key. Not available to browser/anonymous/authenticated roles.
create table public.ct_pin_secret (
 id smallint primary key default 1 check (id=1),
 secret text not null default (gen_random_uuid()::text || gen_random_uuid()::text),
 created_at timestamptz not null default now()
);
alter table public.ct_pin_secret enable row level security;
revoke all on public.ct_pin_secret from public,anon,authenticated,service_role;
grant select on public.ct_pin_secret to service_role;
insert into public.ct_pin_secret(id) values(1);
