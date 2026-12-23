-- NEXUS — Family planı yetki tablosuna yazılabilsin. 0003 yalnız 'Aylık' ve 'Yıllık'
-- değerlerine izin veriyordu; webhook'un 'Aile' satırı reddedilir, alıcı yetki alamazdı.
alter table public.nexus_entitlements drop constraint if exists nexus_entitlements_plan_check;
alter table public.nexus_entitlements
  add constraint nexus_entitlements_plan_check
  check (plan in ('none', 'Aylık', 'Yıllık', 'Aile'));
