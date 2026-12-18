-- NEXUS — Destek talepleri tablosu (support-ticket edge function içindir)
-- Dağıtım: Supabase Dashboard → SQL Editor → bu dosyanın tamamını yapıştır → Run.
-- Tabloya YALNIZ service role (edge function) yazabilir; public okuma/yazma YOK.

create table if not exists public.nexus_support_tickets (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null,
  email       text not null,
  category    text not null default 'General',
  message     text not null,
  status      text not null default 'new'
);

-- Okuma sırasına göre indeks (en yeni talepler önce)
create index if not exists nexus_support_tickets_created_idx
  on public.nexus_support_tickets (created_at desc);

-- Satır seviyesinde güvenlik: anonim/public erişim tamamen kapalı.
alter table public.nexus_support_tickets enable row level security;

-- Public policy TANIMLANMAZ: anon/authenticated rolü hiçbir satırı okuyamaz/yazamaz.
-- Edge function service_role ile çalıştığı için RLS'yi atlar ve yazabilir.
