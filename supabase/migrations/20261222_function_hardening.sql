-- NEXUS — fonksiyon sıkılaştırma (Supabase güvenlik danışmanı: 0011 ve 0028).
-- Davranış değişmez: gövdeler zaten şema adıyla yazılı, yalnız arama yolu sabitlenir.
alter function public.nexus_ai_consume(text, boolean) set search_path = public;
alter function public.nexus_db_size() set search_path = public;
alter function public.sha256_hex(text) set search_path = public;
alter function public.households_touch() set search_path = public;

-- AI sayacı yalnız oturumlu kullanıcı içindir (Worker kullanıcının JWT'siyle çağırır;
-- anonim kota IP üzerinden KV'de tutulur).
revoke execute on function public.nexus_ai_consume(text, boolean) from public, anon;
grant execute on function public.nexus_ai_consume(text, boolean) to authenticated, service_role;

-- Tetikleyici fonksiyonları RPC olarak çağrılmaz; tetikleme EXECUTE yetkisi istemez.
revoke execute on function public.household_messages_guard() from public, anon, authenticated;
revoke execute on function public.household_members_activity() from public, anon, authenticated;
