// Disposable PostgreSQL only. No project URLs, credentials, host ports or persistent data.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const docker = (args, input) =>
  execFileSync("docker", args, { input, encoding: "utf8", timeout: 90000 }).trim();
const id = docker([
  "run",
  "--rm",
  "-d",
  "--network",
  "none",
  "--tmpfs",
  "/var/lib/postgresql/data",
  "-e",
  "POSTGRES_HOST_AUTH_METHOD=trust",
  "postgres:16-alpine",
  "-c",
  "wal_level=logical",
]);
const migration = (name) =>
  readFileSync(new URL("../supabase/migrations/" + name + ".sql", import.meta.url), "utf8");
const sql = (input) =>
  docker(["exec", "-i", id, "psql", "-X", "-q", "-U", "postgres", "-v", "ON_ERROR_STOP=1"], input);
try {
  for (let i = 0; i < 60; i++) {
    await sleep(500);
    try {
      if (
        docker(["exec", id, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]).includes(
          "accepting",
        )
      )
        break;
    } catch {
      /* initdb is still running */
    }
  }
  sql(`
    create role authenticated; create role anon; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz default now());
    insert into auth.users(id,email) values
      ('00000000-0000-0000-0000-000000000001','one@example.test'),
      ('00000000-0000-0000-0000-000000000002','two@example.test');
    create function auth.uid() returns uuid language sql as $$select current_setting('qa.uid')::uuid$$;
    create function auth.jwt() returns jsonb language sql security definer as $$
      select jsonb_build_object('email',email) from auth.users where id=auth.uid()$$;
    grant usage on schema auth to authenticated;
  `);
  for (const file of [
    "0003_nexus_entitlements",
    "20261025_server_side_pack",
    "20261029_households",
    "20261030_households_activity",
    "20261220_household_transfer_creator",
    "20261231_household_fine_perms",
  ])
    sql(migration(file));
  // pg_cron scheduling is hosted-only. Exercise the actual entitlement and quota RPCs.
  sql(migration("20261215_commercial_pack").split("create extension if not exists pg_cron;")[0]);
  const batch =
    migration("20261222_function_hardening") + "\n" + migration("20261223_family_plan_allowed");
  sql(`begin; ${batch}
    insert into nexus_entitlements(email,plan) values ('one@example.test','Aile');
    rollback;
    do $$begin
      if exists(select from nexus_entitlements) then raise exception 'rollback'; end if;
      begin
        insert into nexus_entitlements(email,plan) values ('one@example.test','Aile');
        raise exception 'original constraint missing';
      exception when check_violation then null; end;
    end$$;
    begin; ${batch} commit;
    begin; ${batch} commit;
    grant select on nexus_entitlements to authenticated;
    insert into nexus_entitlements(email,plan,status) values ('one@example.test','Aile','active');
    set role authenticated;
    set qa.uid='00000000-0000-0000-0000-000000000001';
    do $$
    declare
      a uuid := auth.uid();
      b uuid := '00000000-0000-0000-0000-000000000002';
      home uuid;
      invite record;
    begin
      assert not has_function_privilege('anon','public.nexus_ai_consume(text,boolean)','execute');
      assert (select count(*)=1 from nexus_entitlements where plan='Aile');
      select id into home from create_household('QA');
      select * into invite from create_household_invite(home,'two@example.test');
      perform set_config('qa.uid',b::text,false);
      assert not exists(select from nexus_entitlements);
      assert not exists(select from households where id=home);
      assert not nexus_family_status();
      assert not nexus_ai_consume_family(a);
      perform accept_household_invite(invite.code, invite.invite_id, 'Two');
      assert nexus_family_status();
      assert nexus_ai_consume_family(a);
      reset role;
      update nexus_ai_usage set used=2000 where user_id=a;
      set local role authenticated;
      assert not nexus_ai_consume_family(a);
      reset role;
      update nexus_entitlements set status='inactive' where plan='Aile';
      set local role authenticated;
      assert not nexus_family_status();
      assert exists(select from households where id=home);
      assert not is_household_owner(home);
      perform set_config('qa.uid',a::text,false);
      perform set_household_member_access(home,b,'member','{"control":true,"camera_view":false,"lock_control":false}');
      perform set_household_member_access(home,b,'member','{"control":true,"invite":true}');
      assert (select perms @> '{"control":true,"invite":true,"camera_view":false,"lock_control":false}'
              from household_members where household_id=home and user_id=b);
      perform transfer_household_ownership(home,b);
      assert not is_household_owner(home);
      perform set_config('qa.uid',b::text,false);
      assert is_household_owner(home);
      perform remove_household_member(home,a);
      perform set_config('qa.uid',a::text,false);
      assert not exists(select from households where id=home);
    end$$;
    reset role;
    delete from auth.users where email='one@example.test';
    do $$begin assert (select count(*)=1 from households); end$$;
  `);
  console.log(
    "PASS PostgreSQL migration rollback, repeat, grants, two-account visibility, invite, AI quota, revocation, ownership and removal",
  );
} finally {
  docker(["stop", "-t", "3", id]);
}
