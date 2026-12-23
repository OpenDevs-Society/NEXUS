-- NEXUS migration paketi (15 Aralık 2026) — ticari sürdürülebilirlik (sıfır bütçe)
-- Uygulama (MANUEL): Supabase Dashboard → SQL Editor → bu dosya → Run.
-- İçerik:
--   A) nexus_entitlements.past_due_at — ödeme yenileme sorunu bayrağı (anında iptal YOK)
--   B) nexus_nightly_maintenance() — süresi dolan abonelikleri kapat + sayaç/hata saklama (retention)
--   C) pg_cron ile her gün 04:00 UTC'de çalıştırma (ücretsiz planda pg_cron vardır)

-- ============================================================
-- A) Ödeme yenileme sorunu
-- ============================================================
alter table public.nexus_entitlements
  add column if not exists past_due_at timestamptz;

-- ============================================================
-- B) Gece bakımı: entitlement süpürmesi + retention (DB free kotası 500 MB korunur)
-- ============================================================
create or replace function public.nexus_nightly_maintenance()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  -- Süresi dolmuş ama hâlâ aktif görünen abonelikleri kapat (webhook kaçırırsa bile).
  update public.nexus_entitlements
     set status = 'inactive', plan = 'none', past_due_at = null, updated_at = now()
   where status = 'active'
     and period_end is not null
     and period_end < now();

  -- AI sayaçları: günlük kayıtlar 120 günden, aylık kayıtlar 13 aydan eski silinir.
  delete from public.nexus_ai_usage
   where (period ~ '^\d{4}-\d{2}-\d{2}$' and period < to_char(now() - interval '120 days', 'YYYY-MM-DD'))
      or (period ~ '^\d{4}-\d{2}$' and period < to_char(now() - interval '13 months', 'YYYY-MM'));

  -- İstemci hata kayıtları 90 gün saklanır (tablo yoksa hata verme).
  if to_regclass('public.nexus_client_errors') is not null then
    delete from public.nexus_client_errors where created_at < now() - interval '90 days';
  end if;

  -- Günlük pano kaydı 180 gün saklanır.
  if to_regclass('public.nexus_stats_log') is not null then
    delete from public.nexus_stats_log where sent_at < now() - interval '180 days';
  end if;
end;
$$;
revoke all on function public.nexus_nightly_maintenance() from public, anon, authenticated;
-- yalnız pg_cron / service_role çağırır

-- ============================================================
-- D) Family ortak kredi havuzu: ev sahibinin aylık sayacından düşürür.
--    Çağıran, ev sahibinin evinin üyesi olmalı (üyelik RPC içinde doğrulanır);
--    üye olmayan havuzu boşaltamaz. Havuz: ev sahibi + üyeler toplam 2.000/ay.
-- ============================================================
create or replace function public.nexus_ai_consume_family(p_owner uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_caller uuid := auth.uid();
  v_period text := to_char(now(), 'YYYY-MM');
  v_limit int := 2000;
  v_used int;
begin
  if v_caller is null or p_owner is null then return false; end if;
  if v_caller <> p_owner and not exists (
    select 1
      from public.household_members hm
      join public.households h on h.id = hm.household_id
     where h.created_by = p_owner
       and hm.user_id = v_caller
  ) then
    return false;
  end if;

  -- Ev sahibinin aktif Aile aboneliği olmalı (üye, sahibin satırını RLS ile okuyamaz;
  -- yetki denetimi bu yüzden security-definer RPC içinde, e-posta auth.users'tan alınır).
  if not exists (
    select 1
      from public.nexus_entitlements e
     where e.email = (select email from auth.users where id = p_owner)
       and e.status = 'active'
       and e.plan = 'Aile'
       and (e.period_end is null or e.period_end > now())
  ) then
    return false;
  end if;

  insert into public.nexus_ai_usage (user_id, period, used)
  values (p_owner, v_period, 1)
  on conflict (user_id, period)
  do update set used = public.nexus_ai_usage.used + 1, updated_at = now()
  where public.nexus_ai_usage.used < v_limit;

  if not found then return false; end if;
  select used into v_used from public.nexus_ai_usage where user_id = p_owner and period = v_period;
  return v_used <= v_limit;
end;
$$;
revoke all on function public.nexus_ai_consume_family(uuid) from public, anon;
grant execute on function public.nexus_ai_consume_family(uuid) to authenticated;

-- Üye uygulaması için: çağıran, Aile aboneliği aktif bir evin üyesiyse true.
-- (Uygulama bunu yalnızca arayüz durumu için kullanır; kotayı Worker zaten uygular.)
create or replace function public.nexus_family_status()
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select exists (
    select 1
      from public.household_members hm
      join public.households h on h.id = hm.household_id
      join public.nexus_entitlements e
        on e.email = (select email from auth.users where id = h.created_by)
     where hm.user_id = auth.uid()
       and e.status = 'active'
       and e.plan = 'Aile'
       and (e.period_end is null or e.period_end > now())
  );
$$;
revoke all on function public.nexus_family_status() from public, anon;
grant execute on function public.nexus_family_status() to authenticated;

-- ============================================================
-- C) Zamanlama (her gün 04:00 UTC)
-- ============================================================
create extension if not exists pg_cron;
select cron.schedule(
  'nexus-nightly-maintenance',
  '0 4 * * *',
  $$select public.nexus_nightly_maintenance()$$
);
