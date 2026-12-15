# @nexus/server — ARŞİVLENDİ (2026-12-15)

Bu paket **kullanılmıyor ve yayınlanmıyor**. Üretim backend'i Supabase'dir
(edge functions + Postgres + Realtime); yapay zekâ Cloudflare Worker'dadır.
`@nexus/server` (SQLite'lı yerleşik sunucu) erken dönem paralel bir denemeydi:
hiçbir CI/deploy akışı onu yayınlamaz, `packages/client` istemcisi yoktur,
`/app` rotası ölüdür.

Karar (sıfır bütçe denetimi): Kod silinmedi; workspace dışına alındı
(`pnpm-workspace.yaml` içinde `!packages/server`), kök `dev`/`start`/`build:server`
betikleri kaldırıldı. Test dosyaları (bu klasördeki `*.test.ts`) referans olarak
durur; vitest hâlâ koşar.

Canlandırmak isterseniz:

1. `pnpm-workspace.yaml` içindeki `!packages/server` satırını kaldırın.
2. Kök `package.json`'a `dev`/`start`/`build:server` betiklerini geri ekleyin.
3. `pnpm install` ile workspace'e yeniden alın.

Yeni iş buraya yazılmaz; backend değişiklikleri `supabase/` (migrations +
functions) altına yapılır.
