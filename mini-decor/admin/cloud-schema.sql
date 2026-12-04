-- Run once in a NEW Mini Decor Supabase project SQL Editor. Never run on Bill Studio.
create table if not exists public.mini_decor_state (
 id integer primary key check (id=1),
 revision integer not null default 0,
 data jsonb not null
);
alter table public.mini_decor_state enable row level security;
revoke all on table public.mini_decor_state from anon, authenticated;
grant select, insert, update on table public.mini_decor_state to service_role;
insert into public.mini_decor_state (id,revision,data) values (1,0,'{"stock":{},"preorder":{},"orders":[],"ledger":{"costs":{},"pending":{},"sales":[]}}'::jsonb) on conflict (id) do nothing;
