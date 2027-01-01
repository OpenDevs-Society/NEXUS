# NEXUS owner-schema atomic cutover manifest (A0/A1 repo-local — not enabled)

Base-Head: b36d1daadb42894b1427bc2e4c392d49a80c3668
Base-Head-Policy: historical-parent — Base-Head en son production-code delta'sının parent'ıdır;
delivery sonrasında HEAD'den bilinçli olarak geride kalır. Doc-only commit production baseline'ı
değiştirmez; yeni production delta base/hash review gerektirir.

A0 history: base `8d95096bd2b13c9ab589229495bd935f4ebcb463`, commit
`b36d1daadb42894b1427bc2e4c392d49a80c3668`; A0 yalnızca manifest, conformance testi ve QA notu
eklemiştir. A1 committed delta: parent `b36d1daadb42894b1427bc2e4c392d49a80c3668`, commit
`670cdf4a97af72df0ab5f94e458553db3c41e050`; yalnız unwired projector limit-profile propagation ve
mirror/test/doc değişiklikleri içermiştir. Bu belge repo-local plan ve conformance test girdiğidir.
Live router, V2 okuma/yazma/silme/abone olma, authenticated V2 DML grant, V1 read-only policy,
legacy claim, client-gate enforcement veya Supabase deploy içermez. User choices: separate V2
namespace, legacy claim disabled, client gate unwired.

## Status and authorization boundary

- **A0-READY:** Repo-local doküman/test/pure helper hazırlığı; live davranış değiştirmez.
- **A1-READY:** Reviewed repo-local pure helper delta'sı hazır; unwired kalır ve live cutover enablement değildir.
- **B-DEFERRED:** Live davranış veya deployment değiştirir; yeni açık user onayı gerekir.
- **C-REQUIRED:** Owner policy veya disposable hosted staging kanıtı gerekir; lokal mock ile
  kapatılamaz.
- Sınıflandırılmamış direct account-state erişimi, eksik router/kimlik/script-order veya çakışan
  namespace değeri enabled mode'da fail-closed olur. Unprefixed veya sessiz V1 fallback yasaktır.

## Atomic touch-point manifest

### AUTH-WRAPPERS

- Entry: `src/app/auth.js` `nexusGetItem`/`nexusSetItem`/`nexusRemoveItem` (152-179, 268-280).
- Current: E-posta/guest owner ile `<owner>_<key>` V1 physical formu; `nexusStorageSchema=1`.
- Classification: V1 account-state wrapper'ları; credential verileri değil.
- Identity: Doğrulanmış Supabase session uid; V1 coexistence sırasında mevcut owner spelling'leri.
- Behavior: Read/write/delete/realtime/backup/cleanup için tek shared router; current tree değişmez; unprefixed fallback yok.
- Limits: Strict limit profile, exact before-image journal/rollback; V1/V2 length kararı C-required.
- Coexistence: V1-only ve dual-namespace conflict mock'ları; wrapper-only enablement reddedilir.
- Status: B-DEFERRED

### AUTH-DIRECT

- Entry: `src/app/auth.js` cloudSessionAssured, direct session/password/MFA/OAuth paths (50-65, 191-266).
- Current: E-posta anahtarlı direct session/password ve local credential kayıtları.
- Classification: Local-only auth/security barrier ile account profile verisinin ayrımı.
- Identity: Doğrulanmış session uid ve fresh reauth; e-posta hash'inden uid üretilemez.
- Behavior: Read/write/delete/realtime/backup/cleanup classification zorunlu; token/password/MFA/OAuth state otomatik remote V2'ye kopyalanmaz.
- Limits: Credential exclusion, mevcut session rollback guard'ları; local-only account policy C-required.
- Coexistence: Local-only account ve auth rollback testleri; uid fabrication reddedilir.
- Status: C-REQUIRED

### CLOUD-CORE

- Entry: `src/app/cloud-sync.js` adoptSpelling/ownerAliasConflict, snapshotState, owner migration, syncState, local/remote image, cleanup/export/import direct paths.
- Current: Direct V1 physical-key okuma/yazma/silme ve owner alias/migration guard'ları.
- Classification: Account-state sync, alias, migration ve cleanup.
- Identity: Doğrulanmış uid + mevcut alias/ambiguity guard'ları; remote user_id tek başına local ownership kanıtı değil.
- Behavior: Read/write/delete/realtime/backup/cleanup direct path'leri aynı atomic router'a bağlanır; quarantine ve conflict remote DELETE'i korunur.
- Limits: Strict profile, exact-image journal/rollback; sınıflandırılmamış erişim cutover'ı bloklar.
- Coexistence: V1 fixtures korunur; dual-namespace conflict/reverse-parse testleri fail-closed.
- Status: B-DEFERRED

### CLOUD-IDENTITY

- Entry: `src/app/cloud-sync.js` writeSession, clearActiveUser, assureSession, session/image helpers, MFA ve OAuth paths.
- Current: Local session/MFA/OAuth state ve mevcut auth journal'ları.
- Classification: Local-only identity/security schema; generic account state değil.
- Identity: Doğrulanmış session ve fresh reauth; socket uid/alias ownership proof değil.
- Behavior: Read/write/delete/realtime/backup/cleanup için explicit local-only classification; ayrı onay olmadan remote V2 kopyası yok.
- Limits: Credential exclusion ve mevcut session/image journal/rollback guard'ları.
- Coexistence: Mevcut auth rollback/session isolation testleri korunur.
- Status: C-REQUIRED

### CLOUD-DEVICE

- Entry: `src/app/cloud-sync.js` clearPushStorage, syncNow/queue, applyRemoteDevice, announceRemoteChange ve push paths.
- Current: Ayrı `nexus_devices` şeması, device queue ve local push kayıtları.
- Classification: Separate device/push schema; generic V2 account state değil.
- Identity: Doğrulanmış uid ve mevcut device signature/queue guard'ları.
- Behavior: Read/write/delete/realtime/backup/cleanup ayrı şemada kalır; generic V2 tablosuna otomatik merge yok.
- Limits: Mevcut device schema ve queue rollback; ayrı migration yalnız yeni onayla.
- Coexistence: Device/push/realtime regression testleri korunur.
- Status: C-REQUIRED

### WORKER

- Entry: `src/app/automation-worker-storage.js` ve `automation-worker.html` script order.
- Current: auth.js olmadan bağımsız `user()+"_"+key` wrapper implementasyonu.
- Classification: Worker account-state storage.
- Identity: Synchronous olarak doğrulanmış uid; worker auth.js varlığını varsayamaz.
- Behavior: Read/write/delete/realtime/backup/cleanup aynı router contract'ı; enabled mode'da kimlik yoksa fail-closed, unprefixed fallback yok.
- Limits: Worker script-order, limit profile ve exact-image journal.
- Coexistence: Worker-only enablement reddedilir; worker load-order testleri zorunlu.
- Status: B-DEFERRED

### SHIM-ROOM

- Entry: `src/app/nexus-room-scenes-storage.js` early identity shim.
- Current: auth.js öncesi yüklenen shim ve olası unprefixed fallback.
- Classification: Room-scenes account state.
- Identity: Yazma öncesi doğrulanmış uid ve synchronous script order.
- Behavior: Read/write/delete/realtime/backup/cleanup shared router; bağımsız V2 codec veya sessiz fallback yok.
- Limits: Exact before-image ve undo conflict guard'ları.
- Coexistence: Early-load failure ve auth.js gecikmesi fixtures.
- Status: B-DEFERRED

### SHIM-SCENARIO

- Entry: `src/app/nexus-scenario-settings-compat.js` identity shim.
- Current: Scenario-settings compat wrapper ve direct fallback.
- Classification: Scenario-settings account state.
- Identity: Doğrulanmış uid; shim tek başına ownership kanıtı değil.
- Behavior: Read/write/delete/realtime/backup/cleanup shared router; independent V2 codec/unprefixed fallback yok.
- Limits: Strict profile ve exact-image rollback.
- Coexistence: Compat load-order ve conflict fixtures.
- Status: B-DEFERRED

### SHIM-SIRI

- Entry: `src/app/nexus-siri-storage.js` identity shim.
- Current: Siri storage wrapper ve direct fallback.
- Classification: Siri account state/local-device ayrımı owner policy gerektirir.
- Identity: Doğrulanmış uid veya explicit local-device classification.
- Behavior: Read/write/delete/realtime/backup/cleanup için router veya açık local-only sınıfı; sessiz fallback yok.
- Limits: Strict profile ve exact-image journal.
- Coexistence: Siri storage/load-order ve local-device fixtures.
- Status: B-DEFERRED

### SHIM-SMART

- Entry: `src/app/nexus-smart-config.js` identity shim.
- Current: Smart-config wrapper ve direct fallback.
- Classification: Smart-config account state.
- Identity: Doğrulanmış uid; config shim ownership proof değil.
- Behavior: Read/write/delete/realtime/backup/cleanup shared router; independent V2 codec/unprefixed fallback yok.
- Limits: Strict profile ve exact-image rollback.
- Coexistence: Smart-config load-order ve conflict fixtures.
- Status: B-DEFERRED

### IDENTITY-PRODUCERS

- Entry: `nexus-register-page.js`, `login-page.js`, `nexus-register-oauth.js` direct identity/profile writers.
- Current: Direct `email+"_userName"` legacy writer ve session identity üretimi.
- Classification: Identity producer; profile verisi ile local credential ayrımı.
- Identity: Registration/login önce validated Supabase uid kurar; local-only account policy C-required.
- Behavior: Read/write/delete/realtime/backup/cleanup direct writer'ları explicit route/classify edilir; validated session olmadan V2 profile write yok.
- Limits: E-posta hash'inden uid yok; registration/session rollback guard'ları.
- Coexistence: Local-only ve cloud registration/login fixtures.
- Status: B-DEFERRED

### FALLBACKS

- Entry: `desktop.js`, `household-cloud.js`, `lan-connectors.js`, `notify.js`, `theme.js`, `update-check.js`, `nexus-speech.js` ve inventory'deki diğer wrapper-else fallbacks.
- Current: Wrapper yoksa direct/unprefixed localStorage fallback'leri.
- Classification: Key bazında account-state veya explicit global-local.
- Identity: Her key için validated uid veya açık global-local classification.
- Behavior: Read/write/delete/realtime/backup/cleanup enabled mode'da router kullanır; router yoksa localStorage'a sessiz düşmez.
- Limits: Key bazlı profile; unprefixed write ve silently selected V1 key yasak.
- Coexistence: Fallback mutation testleri; sınıflandırılmamış key cutover'ı bloklar.
- Status: B-DEFERRED

### UNDO

- Entry: `src/app/nexus-undo.js` captured writer, `base.call` restore ve accessor/monkey-patch.
- Current: V1 wrapper capture/restore contract'ı.
- Classification: Undo account-state yazma ve exact before-image.
- Identity: uid, namespace, router generation ve limit profile restore boyunca korunur.
- Behavior: Read/write/delete/realtime/backup/cleanup restore aynı router ve conflict detection ile yapılır; stale undo başka account/namespace üzerine yazamaz.
- Limits: Exact before-image, router generation ve limit profile zorunlu.
- Coexistence: Stale undo, cross-account ve cross-namespace conflict testleri.
- Status: B-DEFERRED

### SCRIPT-ORDER

- Entry: Normal page auth/theme injection, worker, four shims ve undo load order.
- Current: auth.js önce gelir; theme.js cloud-config/cloud-sync enjeksiyonunu hemen yapar; cloud-sync ES2017 parse eder.
- Classification: Synchronous initialization barrier.
- Identity: Router/codec ve auth identity migration cloud-sync enjeksiyonundan önce hazır olur.
- Behavior: Read/write/delete/realtime/backup/cleanup için async dynamic-import race yok; ES6-only graceful denial ayrı ES5 bootstrap kararıdır.
- Limits: Synchronous install ve script-order testleri; in-file gate parse hatasını önleyemez.
- Coexistence: Normal/worker/early-shim/undo order fixtures.
- Status: B-DEFERRED

### MOCKS

- Entry: `cloud-sync.test.ts`, `backup.test.ts`, `legacy-records.test.ts` ve realtime mock'ları.
- Current: `${owner()}_${key}` / `${user}_${key}` V1-hardcoded wrapper fixture'ları.
- Classification: V1-only old-client ve dual-namespace test fixture'ları.
- Identity: Fixture uid/namespace açık olur; mock üretim identity proof'u değildir.
- Behavior: Read/write/delete/realtime/backup/cleanup dual fixtures eklenir; V1-only old-client mock'lar korunur; realtime event'leri namespace-tagged olur.
- Limits: Legacy coverage wrapper-only V2 mock'larla değiştirilemez.
- Coexistence: Mutation/conformance ve dual-namespace conflict testleri.
- Status: A0-READY

### REMOTE-GRANTS

- Entry: Stage-1 `20261229_nexus_user_state_v2_namespace.sql` ve future cutover grant migration'ı.
- Current: Authenticated SELECT only, service_role DELETE only; own-row DML politikaları hazır.
- Classification: Remote namespace privilege barrier.
- Identity: `auth.uid()` RLS ve server-only service role.
- Behavior: Read/write/delete/realtime/backup/cleanup için approved release önce authenticated V2 INSERT/UPDATE/DELETE grant + verify, sonra atomic flag; rollback drain sonrası SELECT-only.
- Limits: Flag-before-grant yasak; remote key format/politika sessizce değişmez.
- Coexistence: Hosted grant/RLS testleri C-required.
- Status: B-DEFERRED

### REALTIME

- Entry: V2 publication üyeliği ve live client subscription listesi.
- Current: V2 publication/replica identity hazır; live client V2 subscription yok.
- Classification: Remote realtime namespace.
- Identity: Doğrulanmış uid, namespace-tagged event ve RLS.
- Behavior: Read/write/delete/realtime/backup/cleanup subscription/routing aynı atomic artifact'ta eklenir; V1+V2 double-apply ve conflict sessizce çözülmez.
- Limits: `replica identity full`; DELETE old_record `user_id`+`key` hosted proof C-required.
- Coexistence: Dual-namespace realtime mock ve hosted payload testleri.
- Status: B-DEFERRED

### BACKUP-CLEANUP

- Entry: `src/app/cloud-sync.js` exportBackup/importBackup/backup/clearLocalAccountData.
- Current: Strict V1 export/import/cleanup ve quarantine guard'ları.
- Classification: Account-state portability ve deletion.
- Identity: Doğrulanmış uid/namespace; backup possession claim evidence'ı değil.
- Behavior: Read/write/delete/realtime/backup/cleanup export logical key+namespace (hex physical key değil); V2 import yalnız new/conflict-checked key; cleanup validated uid ve mevcut V1 guard'ları ile yapılır.
- Limits: Exact-image journal; unresolved quarantine metadata/journal'ı korur ve failure raporlar.
- Coexistence: Strict V1 import ve dual-namespace conflict fixtures.
- Status: B-DEFERRED

### LENGTH-RECOVERY

- Entry: V1 snapshot/sync limitleri, V2 codec/value limitleri ve recovery journal/projector.
- Current: V1 UTF-16 units; V2 120 code point key ve 600000 code point value; exact recovery image'lar.
- Classification: Owner/schema length semantics ve crash recovery policy.
- Identity: Canonical valid Unicode; normalization veya silent truncation yok.
- Behavior: Read/write/delete/realtime/backup/cleanup dual-read öncesi UTF-16 vs code point davranışı owner tarafından reconcile edilir; exact before-image tombstone verification'a kadar korunur; hash-only recovery yok.
- Limits: Astral 120/121 ve lone-surrogate testleri; production retention/confidentiality policy C-required.
- Coexistence: Boundary ve crash/rollback fixtures.
- Status: C-REQUIRED

### PROJECTOR-LIMITS

- Entry: `projectStateV2CommittedReceipt` ve plan/parse/verify limit profile propagation.
- Current: Unwired projector optional üçüncü `limits` argümanını tombstone verify'e iletir; omitted/undefined repository default'larını korur.
- Classification: Pure post-commit projection probe.
- Identity: Exact operation/images re-verification; digest ownership proof değil; canonical hash/receipt profile'i bağlamaz.
- Behavior: Read/write/delete/realtime/backup/cleanup live çağrı yok; plan/parse/verify/projector aynı strict profile'ı kabul eder; receipt deletion authorization değil.
- Limits: Tighten-only profile 120/600000 repository maksimlarını gevşetemez; universal UID/physical-key cap yok; future live caller aynı required profile'ı kullanmadan cutover yok.
- Coexistence: Default/undefined compatibility, six exact-boundary, invalid-profile precedence, early-allocation/digest, mutation ve five-mirror hash/no-live-call audit'leri.
- Status: A1-READY

### CLAIM

- Entry: `evaluateStateV2ClaimEvidence` ve legacy claim path'i.
- Current: Pure structural predicate; independent issuer/verifier ve live claim yok.
- Classification: Legacy ownership claim trust boundary.
- Identity: Fresh reauth + unchanged exact before-image + independent signed attestation (uid/physical/logical/value) + no conflict.
- Behavior: Read/write/delete/realtime/backup/cleanup legacy claim disabled kalır; automatic claim/latest-wins/remote user_id/alias/backup proof yok; iki candidate conflict olur.
- Limits: Trust root, key custody, signature, canonical payload, expiry/nonce/revocation C-required.
- Coexistence: Identical-value iki-owner conflict testleri.
- Status: C-REQUIRED

### CLIENT-GATE

- Entry: `evaluateStateV2ClientGate` ve old-client enforcement policy.
- Current: Pure `eligible_only` helper; minimum/enforcement yok; async cloud-sync parse floor var.
- Classification: Old-client compatibility policy.
- Identity: Caller-supplied version/capabilities malicious-client proof değil.
- Behavior: Read/write/delete/realtime/backup/cleanup enforcement unwired kalır; owner minimum/old-client behavior/ES5 bootstrap kararını vermeden live enforcement yok; 1.0.76 hardcoded minimum değil.
- Limits: Strict x.y.z/capability testleri; parse-time denial ayrı ES5 bootstrap ister.
- Coexistence: Old-client drain/freeze/forced-update owner kararı C-required.
- Status: C-REQUIRED

### LOCAL-ACCOUNTS

- Entry: Supabase uid'si olmayan local-only register/login account'ları.
- Current: E-posta anahtarlı local auth ve local data.
- Classification: Non-cloud identity owner policy.
- Identity: Supabase uid veya e-posta hash'i fabricate edilmez.
- Behavior: Read/write/delete/realtime/backup/cleanup local-only namespace/coexistence/migration policy owner kararına kadar V2 profile write yok.
- Limits: Local credential exclusion ve account isolation testleri.
- Coexistence: Local-only account fixtures.
- Status: C-REQUIRED

### CAPS

- Entry: UID, physical-key, attestation-count ve evidence-byte limitleri.
- Current: Optional caller profile caps var; universal default yok; pure attestation loop unbounded.
- Classification: Resource/schema policy.
- Identity: Doğrulanmış limit profile ve issuer evidence.
- Behavior: Read/write/delete/realtime/backup/cleanup live öncesi owner limitleri belirler; constant uydurulmaz; invalid profile fail-closed.
- Limits: Early-allocation testleri ve explicit profile zorunlu.
- Coexistence: Oversized input/evidence fixtures.
- Status: C-REQUIRED

### DELETE-ACCOUNT

- Entry: `supabase/functions/delete-account/logic.ts`, `index.ts` ve V2 migration dependency.
- Current: Repo source V2-first; hosted deploy yapılmadı.
- Classification: Destructive account deletion ve deployment ordering.
- Identity: Yalnız verified caller `user.id`; service role server-only.
- Behavior: Read/write/delete/realtime/backup/cleanup için SQL table/FK verify önce function; V2 failure sonraki silmeleri durdurur; rollback önceki function önce ve V2 retained.
- Limits: Hosted failure/cascade/rollback drill'ları C-required.
- Coexistence: In-memory order testleri + disposable hosted staging.
- Status: C-REQUIRED

### HOSTED-QA

- Entry: Disposable Supabase staging qualification ve release evidence record.
- Current: Hosted V2 run/deploy yok; CI ve real-software run V2 kanıtı değil.
- Classification: External evidence gate.
- Identity: Disposable project/users/roles; redacted transcript ve row counts; secret yok.
- Behavior: Read/write/delete/realtime/backup/cleanup için hosted inventory'deki tüm check'ler production approval öncesi geçer; CI success bunun yerine geçmez.
- Limits: Catalog/RLS/grant/row-count/payload evidence; production deploy ayrı açık onay.
- Coexistence: Cross-user/anon/rollback/old-client staging testleri.
- Status: C-REQUIRED

## Current-tree baseline (A1)

A0 history yukarıdaki kendi base'inde yalnız manifest/test/QA ekledi. A1 committed delta yalnız
unwired projector signature/guard/limits forwarding ve synchronized mirror'lardır. Aşağıdaki
tracked hash'ler reviewed A1 delta dışındaki live behavior değişimini makinece kontrol eder.
Gitignored native mirror'lar CI baseline'ına değil, local five-mirror hash/no-live-call audit'e
tabidir. Future approved changes require manifest and baseline review; hash mismatch fails closed.
1.0.84 sürümünde macOS paketleme, cihazların bağlantı durumuna göre listelenmesi ve senaryo hedefleri güncellendi. Tabloda yalnızca uygulama sürümü değişti.

1.0.83 incelemesi kapsamında GoTrue profilindeki telefon alanı ile MFA faktör dizilerini ayırdık. Hesap eşleşmesi, doğrulanmış faktör denetimleri ve oturumun depolama biçimi korunuyor. Aşağıdaki tabloda iki cloud-sync.js kopyası ve uygulama sürümü güncellendi.

Reviewed 1.0.82 delta: Akıllı sekmeleri, sahne bilgileri ve sohbet kısayollarının görünümü güncellendi. Burada sadece uygulama sürümü değişti.

Reviewed 1.0.81 delta: Dar ekranlarda uzun sekme çevirileri için boşluk ayarlandı. Burada sadece uygulama sürümü değişti.

Reviewed 1.0.80 delta: Akıllı ekranının stilleri ve site görselleri güncellendi. Bu tablodaki değişiklik yalnızca uygulama sürümüdür.

Reviewed 1.0.79 delta: Sürüm numarası ve oturum verilerinin yerel saklama biçimi güncellendi.
Yerel anahtarlık köprüsü olan cihazlarda oturumlar, MFA işaretleri ve keşif kayıtları şifrelenir.
Geri alma işlemi diskteki değerleri aynen korur. Hesap anahtarları, owner-schema, router ve V2 davranışı değişmedi.

| File                                                             | SHA-256                                                            |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| `supabase/migrations/0002_nexus_user_state.sql`                  | `045ac62dc8bf4a88ea3f2c774dc63f5c79299325581caa198595e10cb9de8b72` |
| `supabase/migrations/20261229_nexus_user_state_v2_namespace.sql` | `0bbad5589011c50f718f553bd7eca497af59dedc107df414d197644ff6d54d70` |
| `supabase/functions/delete-account/logic.ts`                     | `19ddf2eb678019b411990d38ee962f401c562a840d0de2d8c8338593246f943f` |
| `supabase/functions/delete-account/index.ts`                     | `59f4ff15bca17f3e2d390abd391dc1e85776cb97a10ddf2bc06e0ac5270e161a` |
| `src/app/app-version.js`                                         | `f9229a045a800a8361a143bd0775d4ab726086904727d0073a5628246d45d481` |
| `src/app/cloud-sync.js`                                          | `34f009d13b22364d81ca7f28d28be6808129f62a8ebf18c7747f745c2bb04637` |
| `www/cloud-sync.js`                                              | `34f009d13b22364d81ca7f28d28be6808129f62a8ebf18c7747f745c2bb04637` |

## Release runbook (B-DEFERRED)

Current tree yalnız `CLIENT_OFF` durumundadır. Aşağıdaki sıra plan fixture'ıdır; uygulanmadı.

| Order | Step                        | Meaning / gate                                                                                                        |
| ----- | --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1     | `SQL_VERIFY`                | Additive SQL ve table/FK/RLS/grant/publication/replica identity hosted staging'de doğrulanır (C-required).            |
| 2     | `DELETE_FUNCTION`           | V2-first delete-account function yalnız tablo doğrulandıktan sonra deploy edilir (B-deferred).                        |
| 3     | `CLIENT_OFF`                | Candidate client artifact'ları atomic flag OFF ile deploy edilir; current behavior budur.                             |
| 4     | `HOSTED_QUALIFICATION`      | Disposable staging RLS/grant/cascade/realtime/delete/rollback kanıtı tamamlanır (C-required).                         |
| 5     | `OWNER_OLD_CLIENT_DECISION` | Owner old-client coexistence/drain/freeze/forced-update ve local-only policy kararını verir (C-required).             |
| 6     | `V2_DML_GRANT`              | Approved cutover migration authenticated V2 INSERT/UPDATE/DELETE grant'lerini ekler (B-deferred).                     |
| 7     | `GRANT_VERIFY`              | Grant ve RLS hosted staging'de yeniden doğrulanır (C-required).                                                       |
| 8     | `ATOMIC_FLAG_ON`            | Tek atomic client flag; router + every writer/reader + realtime + backup/import/cleanup birlikte açılır (B-deferred). |
| 9     | `OLD_CLIENT_DRAIN`          | Approved old-client drain/freeze/forced-update tamamlanır (C-required).                                               |
| 10    | `V1_READ_ONLY`              | Ancak drain sonrasında authenticated V1 DML revoke edilip V1 read-only yapılır (B-deferred).                          |

Wrapper-only, worker-only veya per-file `ENABLE_*` adımı geçersizdir. Flag before grant/verify,
grant/flag before hosted qualification or owner old-client decision, function before table ve
V1 read-only before drain conformance testlerinde reddedilir.

## Rollback runbook (B-DEFERRED)

Routine rollback unmirrored V2 verisini atmaz:

| Order | Step                | Meaning / gate                                                                                   |
| ----- | ------------------- | ------------------------------------------------------------------------------------------------ |
| 1     | `CLIENT_OFF`        | Client ve V2 yazmaları disable/revert edilir.                                                    |
| 2     | `WRITE_DRAIN`       | In-flight yazmalar drain edilir.                                                                 |
| 3     | `V2_DML_REVOKE`     | Authenticated V2 DML SELECT-only'ye çekilir; drain önce gelir.                                   |
| 4     | `PREVIOUS_FUNCTION` | Önceki delete-account function deploy edilir; destructive namespace rollback öncesi zorunludur.  |
| 5     | `RETAIN_V2`         | V2 table, rows, publication ve service_role DELETE rutin olarak korunur; reconciliation gerekir. |

Destruktif rollback yalnızca `DESTRUCTIVE_APPROVAL` ve `EMPTY_NAMESPACE_REVIEW` sonrası ve
`PREVIOUS_FUNCTION` sonrasında `TABLE_DROP` içerebilir. `RETAIN_V2` ile `TABLE_DROP` birlikte
geçersizdir. V1 DML restore için `ROLLBACK_POLICY_APPROVED` önce `V1_DML_RESTORE` gelir.
Revoke-before-drain, client-off-not-first, table-drop-before-function, approval-after-table-drop
ve restore-before-policy ihlalleri reddedilir.

## Coverage residuals and non-goals

- Established inventory yaklaşık 120 non-lang `src/app` JS dosyasını ve auth/cloud-sync dosyalarını
  taradı; HTML script order yalnız 10 temsilci sayfada, lang dictionary'ler yapı spot-check ile,
  inline script/root/www kopyaları ise orijinal kapsam dışında kaldı. Bu manifest exhaustive proof
  iddiası taşımaz. B onayından önce kalan direct access'lerin machine audit'i zorunludur.
- A0 live `src/app/**`, live SQL veya delete-account deployment değiştirmedi. A1 yalnızca unwired
  `_internal` projector limit guard/forwarding ve synchronized mirror'ları değiştirir; live router/
  writer/reader/realtime/backup/import/cleanup çağrısı yok. V2 read/write/claim/subscription,
  minimum version, trust root, automatic migration/claim, universal caps veya yeni remote key format
  içermez. Wrapper-only/per-file cutover kabul edilmez.
- Hosted RLS/grant/cascade/realtime/delete/rollback kanıtları bu belgedeki `HOSTED-QA` kaydı,
  runbook'lar ve `docs/QA.md` limitleri içinde C-required olarak açık kalır. Legacy claim ve client
  gate disabled kalır.
