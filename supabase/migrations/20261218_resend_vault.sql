-- NEXUS — Resend API key Vault'ta durur (whop key pattern'i, 0006 ile ayni mimari).
-- support-ticket ve notify-email function'lari once Deno.env.get("RESEND_API_KEY")
-- function secret'ina bakar; yoksa public.nexus_resend_api_key() RPC'sine duser.
-- Bu dosya 18 Aralik 2026'da connector uzerinden canli uygulamasi yapildi;
-- repo hijyeni icin kayit altina alindi.

-- Not: Gercek anahtar bu dosyada YOK — vault.create_secret canli ortamda
-- bir kez calistirildi (secret id: cdeeb629-d480-4344-a7a1-1e08e328db05).
-- Asagidaki yalnizca RPC tanimidir; anahtar rotasyonu:
--   select vault.update_secret('<secret_id>', '<yeni_key>');

create or replace function public.nexus_resend_api_key()
returns text
language sql
stable
security definer
set search_path = vault, public
as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
$$;

revoke all on function public.nexus_resend_api_key() from public;
revoke all on function public.nexus_resend_api_key() from anon;
revoke all on function public.nexus_resend_api_key() from authenticated;
grant execute on function public.nexus_resend_api_key() to service_role;
