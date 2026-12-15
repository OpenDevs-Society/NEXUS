# @nexus/server — ARŞİVLENDİ (2026-12-15)

Bu paket **kullanılmıyor ve yayınlanmıyor**. Üretim backend'i Supabase'dir
(edge functions + Postgres + Realtime); yapay zekâ Cloudflare Worker'dadır.
`@nexus/server` (SQLite'lı yerleşik sunucu) erken dönem paralel bir denemeydi:
hiçbir CI/deploy akışı onu yayınlamaz, `packages/client` istemcisi yoktur,
`/app` rotası ölüdür.

Karar (sıfır bütçe denetimi): Kod silinmedi. Paket teknik olarak workspace'te
kalıyor (kök tsconfig + vitest hâlâ ona bakıyor; workspace dışına almak CI tip
kontrolünü bozdu, denendi ve geri alındı), ancak kök `dev`/`start`/`build:server`
betikleri kaldırıldı ve hiçbir yayın akışı bu paketi kullanmaz. Test dosyaları
(bu klasördeki `*.test.ts`) referans olarak durur; vitest hâlâ koşar.

Canlandırmak isterseniz:

1. Kök `package.json`'a `dev`/`start`/`build:server` betiklerini geri ekleyin.

Yeni iş buraya yazılmaz; backend değişiklikleri `supabase/` (migrations +
functions) altına yapılır.
