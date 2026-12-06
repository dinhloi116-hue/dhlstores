-- Quynh Tho V25: run once in the chosen Supabase project's SQL editor.
-- Separate namespaced tables, no changes to Mini Decor/Bill Studio.
begin;
create table if not exists public.qt_traffic_daily (
  day date primary key,
  visitors bigint not null default 0 check(visitors>=0),
  web bigint not null default 0 check(web>=0),
  shopee bigint not null default 0 check(shopee>=0),
  zalo bigint not null default 0 check(zalo>=0),
  whatsapp bigint not null default 0 check(whatsapp>=0)
);
create table if not exists public.qt_traffic_visitors (
  day date not null,
  visitor text not null check(visitor ~ '^[a-f0-9]{32}$'),
  primary key(day,visitor)
);
create table if not exists public.qt_traffic_clicks (
  day date not null,
  event_id text not null check(event_id ~ '^[a-f0-9]{32}$'),
  primary key(day,event_id)
);
alter table public.qt_traffic_daily enable row level security;
alter table public.qt_traffic_visitors enable row level security;
alter table public.qt_traffic_clicks enable row level security;
revoke all on public.qt_traffic_daily,public.qt_traffic_visitors,public.qt_traffic_clicks from public,anon,authenticated;
grant select,insert,update,delete on public.qt_traffic_daily,public.qt_traffic_visitors,public.qt_traffic_clicks to service_role;
create or replace function public.qt_traffic_stats(p_day date)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'day',p_day,
    'visitors',coalesce(d.visitors,0),
    'clicks',jsonb_build_object('web',coalesce(d.web,0),'shopee',coalesce(d.shopee,0),'zalo',coalesce(d.zalo,0),'whatsapp',coalesce(d.whatsapp,0)),
    'persistent',true,'metric','daily_unique_browser_estimate')
  from (select p_day as day) q left join public.qt_traffic_daily d on d.day=q.day;
$$;
create or replace function public.qt_traffic_record(p_day date,p_visitor text,p_kind text,p_channel text default null,p_event text default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare added_visit integer; added_click integer := 0;
begin
  if p_day is null or p_day <> (now() at time zone 'Asia/Ho_Chi_Minh')::date
    or p_visitor is null or p_visitor !~ '^[a-f0-9]{32}$'
    or p_kind is null or p_kind not in ('visit','click')
    or (p_kind='click' and (p_channel is null or p_channel not in ('web','shopee','zalo','whatsapp') or p_event is null or p_event !~ '^[a-f0-9]{32}$'))
    then raise exception 'invalid traffic event' using errcode='22023'; end if;
  insert into public.qt_traffic_daily(day) values(p_day) on conflict do nothing;
  insert into public.qt_traffic_visitors(day,visitor) values(p_day,p_visitor) on conflict do nothing;
  get diagnostics added_visit = row_count;
  if p_kind='click' then
    insert into public.qt_traffic_clicks(day,event_id) values(p_day,p_event) on conflict do nothing;
    get diagnostics added_click = row_count;
  end if;
  update public.qt_traffic_daily set
    visitors=visitors+added_visit,
    web=web+case when p_channel='web' then added_click else 0 end,
    shopee=shopee+case when p_channel='shopee' then added_click else 0 end,
    zalo=zalo+case when p_channel='zalo' then added_click else 0 end,
    whatsapp=whatsapp+case when p_channel='whatsapp' then added_click else 0 end
    where day=p_day;
  return public.qt_traffic_stats(p_day);
end;
$$;
revoke all on function public.qt_traffic_stats(date) from public,anon,authenticated;
revoke all on function public.qt_traffic_record(date,text,text,text,text) from public,anon,authenticated;
grant execute on function public.qt_traffic_stats(date) to service_role;
grant execute on function public.qt_traffic_record(date,text,text,text,text) to service_role;
commit;
-- Optional periodic cleanup of expired deduplication identifiers. Historical daily totals are retained:
-- delete from public.qt_traffic_visitors where day < (now() at time zone 'Asia/Ho_Chi_Minh')::date - 30;
-- delete from public.qt_traffic_clicks where day < (now() at time zone 'Asia/Ho_Chi_Minh')::date - 30;
