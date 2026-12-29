import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const MIGRATION_NAME = "20261229_nexus_user_state_v2_namespace.sql";
const MIGRATION_PATH = join(REPO_ROOT, "supabase", "migrations", MIGRATION_NAME);
const migrationSql = existsSync(MIGRATION_PATH) ? readFileSync(MIGRATION_PATH, "utf8") : "";
const normalized = (sql: string) => sql.replace(/\s+/g, " ").toLowerCase();

function requireMigration() {
  expect(migrationSql.length).toBeGreaterThan(0);
  return migrationSql;
}

describe("nexus_user_state_v2 additive namespace migration", () => {
  it("ayrı tabloda exact logical key, boyut sınırları, PK ve auth FK cascade var", () => {
    const sql = requireMigration();
    const text = normalized(sql);

    expect(text).toContain("create table if not exists public.nexus_user_state_v2");
    expect(text).toMatch(
      /user_id uuid not null default auth\.uid\(\) references auth\.users\s*\(id\) on delete cascade/,
    );
    expect(text).toContain("key text not null check (char_length(key) between 1 and 120)");
    expect(text).toContain("value text not null check (char_length(value) <= 600000)");
    expect(text).toContain("primary key (user_id, key)");
    expect(sql).not.toContain("nexusStateV2:");
  });

  it("V2 RLS politikaları ayrı ve stage-1 grant'leri write enable etmiyor", () => {
    const text = normalized(requireMigration());

    expect(text).toContain("alter table public.nexus_user_state_v2 enable row level security");
    for (const verb of ["select", "insert", "update", "delete"]) {
      expect(text).toContain(`nexus_user_state_v2_${verb}_own`);
    }
    expect(text.match(/\(select auth\.uid\(\)\) = user_id/g)?.length ?? 0).toBeGreaterThanOrEqual(
      5,
    );
    expect(text).toContain(
      "revoke all privileges on public.nexus_user_state_v2 from public, anon, authenticated, service_role;",
    );
    expect(text).toContain("grant select on public.nexus_user_state_v2 to authenticated;");
    expect(text).toContain("grant delete on public.nexus_user_state_v2 to service_role;");
    expect(text).not.toMatch(/grant\s+(insert|update|delete)\b[^;]*\bto\s+authenticated\s*;/i);
    expect(text).not.toMatch(/grant\s+all\b/i);
  });

  it("realtime üyeliği idempotent ve DELETE old_record için replica identity full", () => {
    const text = normalized(requireMigration());

    expect(text).toContain("supabase_realtime");
    expect(text).toContain("pg_publication_tables");
    expect(text).toContain("if not exists");
    expect(text).toContain("nexus_user_state_v2");
    expect(text).toContain("replica identity full");
  });

  it("V1 satır/politika/grant değişikliği ve destruktif routine rollback yok", () => {
    const sql = requireMigration();
    const text = normalized(sql);

    expect(text).not.toMatch(/alter\s+table\s+public\.nexus_user_state\b/i);
    expect(text).not.toMatch(/drop\s+table\s+public\.nexus_user_state\b/i);
    expect(text).not.toMatch(/delete\s+from\s+public\.nexus_user_state\b/i);
    expect(text).not.toMatch(/update\s+public\.nexus_user_state\b/i);
    expect(text).not.toMatch(/insert\s+into\s+public\.nexus_user_state\b/i);
    expect(text).not.toContain("nexus_user_state_select_own");
    expect(text).not.toContain("nexus_user_state_insert_own");
    expect(text).not.toContain("nexus_user_state_update_own");
    expect(text).not.toContain("nexus_user_state_delete_own");
    expect(text).not.toContain("drop table public.nexus_user_state_v2");
  });

  it("deployment notu SQL-first, function-second ve function-first rollback söylüyor", () => {
    requireMigration();
    const index = readFileSync(
      join(REPO_ROOT, "supabase", "functions", "delete-account", "index.ts"),
      "utf8",
    );
    const migrationAt = index.indexOf(MIGRATION_NAME);
    const deployAt = index.indexOf("supabase functions deploy delete-account");
    const rollbackAt = index.indexOf("önceki function");

    expect(migrationAt).toBeGreaterThan(-1);
    expect(deployAt).toBeGreaterThan(migrationAt);
    expect(rollbackAt).toBeGreaterThan(deployAt);
    expect(index).not.toContain("ek migration gerekmez");
  });

  it("live src/app ve www okuma/yazma/realtime/claim yollarında V2 tablo referansı yok", () => {
    requireMigration();
    const roots = [join(REPO_ROOT, "src", "app"), join(REPO_ROOT, "www")];

    for (const appRoot of roots) {
      const files = readdirSync(appRoot).filter((file) => file.endsWith(".js"));
      expect(files.length, appRoot).toBeGreaterThan(0);
      for (const file of files) {
        expect(readFileSync(join(appRoot, file), "utf8"), join(appRoot, file)).not.toContain(
          "nexus_user_state_v2",
        );
      }
    }
  });
});
