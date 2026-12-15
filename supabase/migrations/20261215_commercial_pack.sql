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
revoke all on function public.nexus_nightly_maintenance() from anon, authenticated;
-- yalnız pg_cron / service_role çağırır

-- ============================================================
-- C) Zamanlama (her gün 04:00 UTC)
-- ============================================================
create extension if not exists pg_cron;
select cron.schedule(
  'nexus-nightly-maintenance',
  '0 4 * * *',
  $$select public.nexus_nightly_maintenance()$$
);
