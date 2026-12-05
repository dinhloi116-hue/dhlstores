-- Mini Decor V12: separate persistent daily aggregate, no order/customer data.
-- Run in the SQL editor of the owner's Supabase project. Safe to rerun.
create table if not exists public.mini_decor_traffic (
  day date not null,
  source text not null check (source in ('tiktok','direct','other')),
  views bigint not null default 0 check (views >= 0),
  primary key (day, source)
);
alter table public.mini_decor_traffic enable row level security;
revoke all on table public.mini_decor_traffic from anon, authenticated;
grant select, insert, update on table public.mini_decor_traffic to service_role;
create or replace function public.mini_decor_traffic_increment(p_day date, p_source text)
returns bigint language sql security invoker set search_path = '' as $$
 insert into public.mini_decor_traffic(day,source,views) values (p_day,p_source,1)
 on conflict (day,source) do update set views = public.mini_decor_traffic.views + 1
 returning views;
$$;
create or replace function public.mini_decor_traffic_totals(p_day date)
returns table(source text,total bigint,today bigint)
language sql stable security invoker set search_path = '' as $$
 select t.source, sum(t.views)::bigint, coalesce(sum(t.views) filter (where t.day=p_day),0)::bigint
 from public.mini_decor_traffic t group by t.source;
$$;
revoke all on function public.mini_decor_traffic_increment(date,text) from public, anon, authenticated;
revoke all on function public.mini_decor_traffic_totals(date) from public, anon, authenticated;
grant execute on function public.mini_decor_traffic_increment(date,text) to service_role;
grant execute on function public.mini_decor_traffic_totals(date) to service_role;
