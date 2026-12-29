-- NEXUS V2 account-state namespace: additive, repo-local stage-1 preparation.
-- Bu dosya uygulandığında V1 satırları, politikaları ve grant'leri değiştirilmez.
-- V1 read-only cutover, authenticated V2 DML, live client writers, legacy claim ve
-- client-gate enforcement ayrı açık onay ve atomic all-writer planı gerektirir.
-- Routine rollback iki tabloyu ve satırları korur; destruktif down migration yoktur.

create table if not exists public.nexus_user_state_v2 (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (char_length(key) between 1 and 120),
  value text not null check (char_length(value) <= 600000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.nexus_user_state_v2 enable row level security;

drop policy if exists "nexus_user_state_v2_select_own" on public.nexus_user_state_v2;
drop policy if exists "nexus_user_state_v2_insert_own" on public.nexus_user_state_v2;
drop policy if exists "nexus_user_state_v2_update_own" on public.nexus_user_state_v2;
drop policy if exists "nexus_user_state_v2_delete_own" on public.nexus_user_state_v2;

create policy "nexus_user_state_v2_select_own"
  on public.nexus_user_state_v2 for select
  using ((select auth.uid()) = user_id);

create policy "nexus_user_state_v2_insert_own"
  on public.nexus_user_state_v2 for insert
  with check ((select auth.uid()) = user_id);

create policy "nexus_user_state_v2_update_own"
  on public.nexus_user_state_v2 for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "nexus_user_state_v2_delete_own"
  on public.nexus_user_state_v2 for delete
  using ((select auth.uid()) = user_id);

-- Stage 1: authenticated role yalnızca kendi satırlarını okuyabilir. V2 DML grant'leri
-- bilinçli olarak verilmez; politikaların varlığı tek başına tablo ayrıcalığı sağlamaz.
revoke all privileges on public.nexus_user_state_v2 from public, anon, authenticated, service_role;
grant select on public.nexus_user_state_v2 to authenticated;
grant delete on public.nexus_user_state_v2 to service_role;

create index if not exists nexus_user_state_v2_user_updated
  on public.nexus_user_state_v2 (user_id, updated_at desc);

-- Yalnız V2 tablosunu yayına ekle. Live client abonelik listesi bu migrasyonla değişmez.
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'nexus_user_state_v2'
  ) then
    execute 'alter publication supabase_realtime add table public.nexus_user_state_v2';
  end if;
end
$$;

-- DELETE old_record içinde user_id ve key bulunması için tam kimlik gerekir.
alter table public.nexus_user_state_v2 replica identity full;

-- Dağıtım sırası güvenlik kontrolüdür: önce bu SQL uygulanır ve tablo/FK/RLS/grant/
-- publication/replica identity doğrulanır; sonra güncellenmiş delete-account function
-- deploy edilir. Rollback'te önceki function önce deploy edilir; V2 tablosu ve satırları
-- rutin olarak korunur. Auth-user silme FK cascade'i eski function sürümleri için güvenlik
-- ağıdır; hosted staging doğrulaması olmadan üretim deploy'u yapılmaz.
