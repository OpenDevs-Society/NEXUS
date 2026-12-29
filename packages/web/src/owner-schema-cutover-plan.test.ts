import { afterEach, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const MANIFEST_PATH = join(REPO_ROOT, "docs", "OWNER-SCHEMA-CUTOVER.md");
const BASE_HEAD = "b36d1daadb42894b1427bc2e4c392d49a80c3668";
const manifest = existsSync(MANIFEST_PATH) ? readFileSync(MANIFEST_PATH, "utf8") : "";
const CLOUD_SOURCE = readFileSync(join(REPO_ROOT, "src", "app", "cloud-sync.js"), "utf8");

const REQUIRED_ENTRIES = [
  "AUTH-WRAPPERS",
  "AUTH-DIRECT",
  "CLOUD-CORE",
  "CLOUD-IDENTITY",
  "CLOUD-DEVICE",
  "WORKER",
  "SHIM-ROOM",
  "SHIM-SCENARIO",
  "SHIM-SIRI",
  "SHIM-SMART",
  "IDENTITY-PRODUCERS",
  "FALLBACKS",
  "UNDO",
  "SCRIPT-ORDER",
  "MOCKS",
  "REMOTE-GRANTS",
  "REALTIME",
  "BACKUP-CLEANUP",
  "LENGTH-RECOVERY",
  "PROJECTOR-LIMITS",
  "CLAIM",
  "CLIENT-GATE",
  "LOCAL-ACCOUNTS",
  "CAPS",
  "DELETE-ACCOUNT",
  "HOSTED-QA",
] as const;
const REQUIRED_FIELDS = [
  "Entry",
  "Current",
  "Classification",
  "Identity",
  "Behavior",
  "Limits",
  "Coexistence",
  "Status",
] as const;
const REQUIRED_RUNBOOK_STEPS = [
  "SQL_VERIFY",
  "DELETE_FUNCTION",
  "CLIENT_OFF",
  "HOSTED_QUALIFICATION",
  "OWNER_OLD_CLIENT_DECISION",
  "V2_DML_GRANT",
  "GRANT_VERIFY",
  "ATOMIC_FLAG_ON",
  "OLD_CLIENT_DRAIN",
  "V1_READ_ONLY",
  "WRITE_DRAIN",
  "V2_DML_REVOKE",
  "PREVIOUS_FUNCTION",
  "RETAIN_V2",
  "DESTRUCTIVE_APPROVAL",
  "EMPTY_NAMESPACE_REVIEW",
  "TABLE_DROP",
  "ROLLBACK_POLICY_APPROVED",
  "V1_DML_RESTORE",
] as const;
const BASELINE_FILES = [
  "supabase/migrations/0002_nexus_user_state.sql",
  "supabase/migrations/20261229_nexus_user_state_v2_namespace.sql",
  "supabase/functions/delete-account/logic.ts",
  "supabase/functions/delete-account/index.ts",
  "src/app/app-version.js",
  "src/app/cloud-sync.js",
  "www/cloud-sync.js",
] as const;

function requireManifest() {
  expect(manifest.length).toBeGreaterThan(0);
  return manifest;
}

function entryBody(markdown: string, id: string) {
  const heading = `### ${id}\n`;
  const start = markdown.indexOf(heading);
  if (start < 0) return null;
  const body = markdown.slice(start + heading.length);
  const next = body.search(/^### [A-Z0-9-]+\s*$|^## /m);
  return next < 0 ? body : body.slice(0, next);
}

function removeEntry(markdown: string, id: string) {
  const heading = `### ${id}\n`;
  const start = markdown.indexOf(heading);
  if (start < 0) return markdown;
  const body = entryBody(markdown, id)!;
  const end = start + heading.length + body.length;
  return markdown.slice(0, start) + markdown.slice(end);
}

function validateManifest(markdown: string) {
  const errors: string[] = [];
  if (!markdown.includes(`Base-Head: ${BASE_HEAD}`)) errors.push("base-head");
  if (!markdown.includes("Base-Head-Policy: historical-parent")) {
    errors.push("base-head-policy");
  }
  if (!markdown.includes("## Release runbook")) errors.push("release-runbook");
  if (!markdown.includes("## Rollback runbook")) errors.push("rollback-runbook");
  for (const id of REQUIRED_ENTRIES) {
    const body = entryBody(markdown, id);
    if (body === null) {
      errors.push(`missing:${id}`);
      continue;
    }
    for (const field of REQUIRED_FIELDS) {
      if (!body.includes(`- ${field}:`)) errors.push(`${id}:${field}`);
    }
    const status = /- Status: ([^\n]+)/.exec(body)?.[1].trim() ?? "";
    if (!/^(A0-READY|A1-READY|B-DEFERRED|C-REQUIRED)$/.test(status)) {
      errors.push(`${id}:Status`);
    }
  }
  for (const step of REQUIRED_RUNBOOK_STEPS) {
    if (!markdown.includes(`\`${step}\``)) errors.push(`runbook:${step}`);
  }
  return errors;
}

function validateBaseline(markdown: string) {
  const errors: string[] = [];
  const rows = new Map<string, string>();
  for (const match of markdown.matchAll(/^\|\s*`([^`]+)`\s*\|\s*`([0-9a-f]{64})`\s*\|$/gm)) {
    rows.set(match[1], match[2]);
  }
  for (const file of BASELINE_FILES) {
    const expected = rows.get(file);
    if (!expected) {
      errors.push(`missing-hash:${file}`);
      continue;
    }
    const actual = createHash("sha256")
      .update(readFileSync(join(REPO_ROOT, file)))
      .digest("hex");
    if (actual !== expected) errors.push(`hash:${file}`);
  }
  return errors;
}

function projectorReferenceErrors(source: string) {
  const definition = /^async function projectStateV2CommittedReceipt\([^)]*\) \{$/;
  const exposure = /^projectStateV2CommittedReceipt: projectStateV2CommittedReceipt,$/;
  const lines = source
    .split(/\r?\n/)
    .filter((line) => line.includes("projectStateV2CommittedReceipt"));
  const errors: string[] = [];
  if (lines.length !== 2) errors.push(`projector-reference-line-count:${lines.length}`);
  for (const line of lines) {
    const trimmed = line.trim();
    const isDefinition = definition.test(trimmed);
    const isExposure = exposure.test(trimmed);
    if (!isDefinition && !isExposure) {
      errors.push(`projector-reference:${trimmed}`);
      continue;
    }
    const occurrences = trimmed.split("projectStateV2CommittedReceipt").length - 1;
    const expected = isDefinition ? 1 : 2;
    if (occurrences !== expected) {
      errors.push(`projector-reference-occurrences:${occurrences}`);
    }
  }
  return errors;
}

const VALID_RELEASE = [
  "SQL_VERIFY",
  "DELETE_FUNCTION",
  "CLIENT_OFF",
  "HOSTED_QUALIFICATION",
  "OWNER_OLD_CLIENT_DECISION",
  "V2_DML_GRANT",
  "GRANT_VERIFY",
  "ATOMIC_FLAG_ON",
  "OLD_CLIENT_DRAIN",
  "V1_READ_ONLY",
];
const RELEASE_REQUIRED = [...VALID_RELEASE];

function moveBefore(steps: string[], step: string, before: string) {
  const copy = steps.filter((item) => item !== step);
  copy.splice(copy.indexOf(before), 0, step);
  return copy;
}

function validateRelease(steps: string[]) {
  const errors: string[] = [];
  for (const step of RELEASE_REQUIRED) {
    if (!steps.includes(step)) errors.push(`missing:${step}`);
  }
  for (const step of steps) {
    if (step.startsWith("ENABLE_")) errors.push(`partial-enablement:${step}`);
  }
  const flag = steps.indexOf("ATOMIC_FLAG_ON");
  const grant = steps.indexOf("V2_DML_GRANT");
  const verify = steps.indexOf("GRANT_VERIFY");
  if (flag >= 0 && grant >= 0 && flag < grant) errors.push("flag-before-grant");
  if (flag >= 0 && verify >= 0 && flag < verify) errors.push("flag-before-grant-verify");
  const hosted = steps.indexOf("HOSTED_QUALIFICATION");
  const ownerDecision = steps.indexOf("OWNER_OLD_CLIENT_DECISION");
  if (flag >= 0 && hosted >= 0 && flag < hosted) {
    errors.push("flag-before-hosted-qualification");
  }
  if (flag >= 0 && ownerDecision >= 0 && flag < ownerDecision) {
    errors.push("flag-before-owner-decision");
  }
  if (grant >= 0 && hosted >= 0 && grant < hosted) {
    errors.push("grant-before-hosted-qualification");
  }
  if (grant >= 0 && ownerDecision >= 0 && grant < ownerDecision) {
    errors.push("grant-before-owner-decision");
  }
  const sql = steps.indexOf("SQL_VERIFY");
  const fn = steps.indexOf("DELETE_FUNCTION");
  if (sql >= 0 && fn >= 0 && fn < sql) errors.push("function-before-table");
  const drain = steps.indexOf("OLD_CLIENT_DRAIN");
  const readonly = steps.indexOf("V1_READ_ONLY");
  if (drain >= 0 && readonly >= 0 && readonly < drain) {
    errors.push("v1-readonly-before-drain");
  }
  return errors;
}

const VALID_ROLLBACK = [
  "CLIENT_OFF",
  "WRITE_DRAIN",
  "V2_DML_REVOKE",
  "PREVIOUS_FUNCTION",
  "RETAIN_V2",
];
const ROLLBACK_REQUIRED = ["CLIENT_OFF", "WRITE_DRAIN", "V2_DML_REVOKE", "PREVIOUS_FUNCTION"];

function validateRollback(steps: string[]) {
  const errors: string[] = [];
  for (const step of ROLLBACK_REQUIRED) {
    if (!steps.includes(step)) errors.push(`missing:${step}`);
  }
  const clientOff = steps.indexOf("CLIENT_OFF");
  if (clientOff > 0) errors.push("client-off-not-first");
  for (const step of steps) {
    if (step.startsWith("ENABLE_")) errors.push(`partial-enablement:${step}`);
  }
  const drain = steps.indexOf("WRITE_DRAIN");
  const revoke = steps.indexOf("V2_DML_REVOKE");
  if (drain >= 0 && revoke >= 0 && revoke < drain) errors.push("revoke-before-drain");
  const previous = steps.indexOf("PREVIOUS_FUNCTION");
  const drop = steps.indexOf("TABLE_DROP");
  if (drop >= 0 && previous >= 0 && drop < previous) errors.push("table-drop-before-function");
  if (drop >= 0) {
    for (const approval of ["DESTRUCTIVE_APPROVAL", "EMPTY_NAMESPACE_REVIEW"]) {
      const index = steps.indexOf(approval);
      if (index < 0) errors.push(`missing:${approval}`);
      else if (index > drop) errors.push(`approval-after-table-drop:${approval}`);
    }
    if (steps.includes("RETAIN_V2")) errors.push("rollback-conflict");
  } else if (!steps.includes("RETAIN_V2")) {
    errors.push("missing:RETAIN_V2");
  }
  const restore = steps.indexOf("V1_DML_RESTORE");
  const policy = steps.indexOf("ROLLBACK_POLICY_APPROVED");
  if (restore >= 0 && (policy < 0 || policy > restore)) errors.push("v1-restore-before-policy");
  return errors;
}

function loadCloudInternal() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => (values.has(key) ? values.get(key)! : null),
    setItem: (key: string, value: string) => void values.set(key, String(value)),
    removeItem: (key: string) => void values.delete(key),
    get length() {
      return values.size;
    },
    key: (index: number) => [...values.keys()][index] ?? null,
  };
  (globalThis as Record<string, unknown>).localStorage = storage;
  const window: Record<string, unknown> = { localStorage: storage };
  new Function("window", "fetch", CLOUD_SOURCE)(window, () =>
    Promise.reject(new Error("network disabled")),
  );
  return { api: (window as any).nexusCloud._internal, storage };
}

afterEach(() => {
  delete (globalThis as Record<string, unknown>).localStorage;
});

describe("owner-schema A0 cutover manifest and rollout guards", () => {
  it("manifest tüm touch-point alanlarını, runbook adımlarını ve current baseline'ı taşır", () => {
    const text = requireManifest();
    expect(validateManifest(text)).toEqual([]);
    expect(validateBaseline(text)).toEqual([]);
    expect(entryBody(text, "LENGTH-RECOVERY")).toContain("UTF-16");
    expect(entryBody(text, "LENGTH-RECOVERY")).toContain("code point");
  });

  it("her entry, zorunlu alan, runbook adımı ve statü mutasyonu reddedilir", () => {
    const text = requireManifest();
    for (const id of REQUIRED_ENTRIES) {
      expect(validateManifest(removeEntry(text, id))).toContain(`missing:${id}`);
    }
    const missingIdentity = text.replace("- Identity:", "- Removed-Identity:");
    expect(validateManifest(missingIdentity)).toContain("AUTH-WRAPPERS:Identity");
    const enabled = text.replace("- Status: B-DEFERRED", "- Status: ENABLED");
    expect(validateManifest(enabled)).toContain("AUTH-WRAPPERS:Status");
    const invalidA1 = text.replace("- Status: A1-READY", "- Status: ENABLED");
    expect(validateManifest(invalidA1)).toContain("PROJECTOR-LIMITS:Status");
    for (const step of REQUIRED_RUNBOOK_STEPS) {
      const mutated = text.split(`\`${step}\``).join("");
      expect(validateManifest(mutated)).toContain(`runbook:${step}`);
    }
  });

  it("baseline hash mutasyonu ve live enablement referansı current-tree audit'te yakalanır", () => {
    const text = requireManifest();
    const mutated = text.replace(
      /(`src\/app\/app-version\.js`\s*\|\s*`)[0-9a-f]{64}(`\s*\|)/,
      `$1${"0".repeat(64)}$2`,
    );
    expect(validateBaseline(mutated)).toContain("hash:src/app/app-version.js");
    const mutatedCloud = text.replace(
      /(`src\/app\/cloud-sync\.js`\s*\|\s*`)[0-9a-f]{64}(`\s*\|)/,
      `$1${"0".repeat(64)}$2`,
    );
    expect(validateBaseline(mutatedCloud)).toContain("hash:src/app/cloud-sync.js");

    for (const root of [join(REPO_ROOT, "src", "app"), join(REPO_ROOT, "www")]) {
      for (const file of readdirSync(root).filter((name) => name.endsWith(".js"))) {
        const path = join(root, file);
        if (basename(path) === "cloud-sync.js") continue;
        expect(readFileSync(path, "utf8"), path).not.toMatch(
          /nexus_user_state_v2|evaluateStateV2ClientGate|evaluateStateV2ClaimEvidence|projectStateV2CommittedReceipt|stateV2Key/,
        );
      }
    }
    const cloudMirrors = [
      { file: "src/app/cloud-sync.js", required: true },
      { file: "www/cloud-sync.js", required: true },
      { file: "desktop/app/cloud-sync.js", required: false },
      { file: "android/app/src/main/assets/public/cloud-sync.js", required: false },
      { file: "ios/App/App/public/cloud-sync.js", required: false },
    ];
    for (const { file, required } of cloudMirrors) {
      const path = join(REPO_ROOT, file);
      const present = existsSync(path);
      expect(present || !required, `missing tracked cloud-sync mirror: ${file}`).toBe(true);
      if (!present) continue;
      const source = readFileSync(path, "utf8");
      expect(projectorReferenceErrors(source), `projector references: ${file}`).toEqual([]);
    }
    const definitionLine =
      "  async function projectStateV2CommittedReceipt(input, digest, limits) {";
    const exposureLine = "      projectStateV2CommittedReceipt: projectStateV2CommittedReceipt,";
    const projectorMutations = [
      CLOUD_SOURCE.replace(
        definitionLine,
        `${definitionLine} projectStateV2CommittedReceipt(input, digest);`,
      ),
      CLOUD_SOURCE.replace(
        definitionLine,
        `${definitionLine} aliasedProjector = projectStateV2CommittedReceipt;`,
      ),
      CLOUD_SOURCE.replace(
        exposureLine,
        `${exposureLine} projectStateV2CommittedReceipt(input, digest);`,
      ),
      CLOUD_SOURCE.replace(
        definitionLine,
        "  const aliasedProjector = projectStateV2CommittedReceipt;\n" +
          "  aliasedProjector(input, digest);\n" +
          definitionLine,
      ),
      CLOUD_SOURCE.replace(
        definitionLine,
        `  // projectStateV2CommittedReceipt\n${definitionLine}`,
      ),
      CLOUD_SOURCE.replace(exposureLine, ""),
      CLOUD_SOURCE.replace(definitionLine, ""),
      CLOUD_SOURCE.replace(exposureLine, `${exposureLine}\n${exposureLine}`),
    ];
    expect(projectorMutations.every((mutated) => mutated !== CLOUD_SOURCE)).toBe(true);
    const missedProjectorMutations = projectorMutations.flatMap((mutated, index) =>
      projectorReferenceErrors(mutated).length === 0 ? [`mutation-${index}`] : [],
    );
    expect(missedProjectorMutations).toEqual([]);
    for (const file of readdirSync(join(REPO_ROOT, "supabase", "migrations"))) {
      if (!file.endsWith(".sql") || file === "0002_nexus_user_state.sql") continue;
      const path = join(REPO_ROOT, "supabase", "migrations", file);
      const sql = readFileSync(path, "utf8");
      expect(sql, file).not.toMatch(
        /grant\s+(insert|update|delete)\b[^;]*nexus_user_state_v2[^;]*authenticated/i,
      );
      expect(sql, file).not.toMatch(
        /(drop|create)\s+policy\b[^;]*\bon\s+public\.nexus_user_state\b/i,
      );
      expect(sql, file).not.toMatch(/revoke\b[^;]*\bon\s+public\.nexus_user_state\b/i);
    }
  });

  it("release fixtures flag-before-grant, function-before-table ve partial enablement'ı reddeder", () => {
    expect(validateRelease(VALID_RELEASE)).toEqual([]);
    expect(validateRelease(VALID_RELEASE.filter((step) => step !== "V2_DML_GRANT"))).toContain(
      "missing:V2_DML_GRANT",
    );
    expect(validateRelease(moveBefore(VALID_RELEASE, "ATOMIC_FLAG_ON", "V2_DML_GRANT"))).toContain(
      "flag-before-grant",
    );
    expect(validateRelease(moveBefore(VALID_RELEASE, "DELETE_FUNCTION", "SQL_VERIFY"))).toContain(
      "function-before-table",
    );
    expect(
      validateRelease(moveBefore(VALID_RELEASE, "V1_READ_ONLY", "OLD_CLIENT_DRAIN")),
    ).toContain("v1-readonly-before-drain");
    for (const step of ["ENABLE_AUTH_WRAPPER", "ENABLE_WORKER", "ENABLE_CLOUD_SYNC"]) {
      expect(validateRelease([...VALID_RELEASE, step])).toContain(`partial-enablement:${step}`);
    }
    const prerequisiteCases = [
      [
        moveBefore(VALID_RELEASE, "HOSTED_QUALIFICATION", "OLD_CLIENT_DRAIN"),
        "flag-before-hosted-qualification",
      ],
      [
        moveBefore(VALID_RELEASE, "OWNER_OLD_CLIENT_DECISION", "OLD_CLIENT_DRAIN"),
        "flag-before-owner-decision",
      ],
      [
        moveBefore(VALID_RELEASE, "HOSTED_QUALIFICATION", "ATOMIC_FLAG_ON"),
        "grant-before-hosted-qualification",
      ],
      [
        moveBefore(VALID_RELEASE, "OWNER_OLD_CLIENT_DECISION", "ATOMIC_FLAG_ON"),
        "grant-before-owner-decision",
      ],
    ] as const;
    const missedPrerequisites = prerequisiteCases.flatMap(([steps, code]) =>
      validateRelease(steps).includes(code) ? [] : [code],
    );
    expect(missedPrerequisites).toEqual([]);
  });

  it("rollback fixtures drain, function-first, approval ve V1 restore sırasını zorlar", () => {
    expect(validateRollback(VALID_ROLLBACK)).toEqual([]);
    expect(
      validateRollback([
        "CLIENT_OFF",
        "WRITE_DRAIN",
        "V2_DML_REVOKE",
        "PREVIOUS_FUNCTION",
        "DESTRUCTIVE_APPROVAL",
        "EMPTY_NAMESPACE_REVIEW",
        "TABLE_DROP",
      ]),
    ).toEqual([]);
    expect(validateRollback(moveBefore(VALID_ROLLBACK, "V2_DML_REVOKE", "WRITE_DRAIN"))).toContain(
      "revoke-before-drain",
    );
    const destructive = [
      ...VALID_ROLLBACK.filter((step) => step !== "RETAIN_V2"),
      "DESTRUCTIVE_APPROVAL",
      "EMPTY_NAMESPACE_REVIEW",
      "TABLE_DROP",
    ];
    expect(validateRollback(moveBefore(destructive, "TABLE_DROP", "PREVIOUS_FUNCTION"))).toContain(
      "table-drop-before-function",
    );
    expect(
      validateRollback([...VALID_ROLLBACK.filter((step) => step !== "RETAIN_V2"), "TABLE_DROP"]),
    ).toContain("missing:DESTRUCTIVE_APPROVAL");
    const approvalPlacementCases = [
      {
        steps: moveBefore(destructive, "TABLE_DROP", "DESTRUCTIVE_APPROVAL"),
        expected: [
          "approval-after-table-drop:DESTRUCTIVE_APPROVAL",
          "approval-after-table-drop:EMPTY_NAMESPACE_REVIEW",
        ],
      },
      {
        steps: moveBefore(destructive, "TABLE_DROP", "EMPTY_NAMESPACE_REVIEW"),
        expected: ["approval-after-table-drop:EMPTY_NAMESPACE_REVIEW"],
      },
    ];
    const missedApprovalPlacement = approvalPlacementCases.flatMap(({ steps, expected }) => {
      const errors = validateRollback(steps);
      return expected.filter((code) => !errors.includes(code));
    });
    expect(missedApprovalPlacement).toEqual([]);
    expect(
      validateRollback([...VALID_ROLLBACK, "V1_DML_RESTORE", "ROLLBACK_POLICY_APPROVED"]),
    ).toContain("v1-restore-before-policy");
    expect(validateRollback(moveBefore(VALID_ROLLBACK, "CLIENT_OFF", "V2_DML_REVOKE"))).toContain(
      "client-off-not-first",
    );
  });

  it("V1-only old-client okuması sürer ve reverse-parse gerçek helper'da quarantine olur", () => {
    const { api, storage } = loadCloudInternal();
    storage.setItem("user@example.com_nexusTheme", "dark");
    expect(api.snapshotState("user@example.com", "sync")).toEqual({ nexusTheme: "dark" });

    storage.setItem("a_b@c.co_nexusTheme", "keep");
    let code = "";
    try {
      api.snapshotState("a_b@c.co", "sync");
    } catch (error) {
      code = (error as { code?: string }).code ?? "";
    }
    expect(code).toBe("state_quarantined");
    expect(storage.getItem("a_b@c.co_nexusTheme")).toBe("keep");
  });

  it("iki evidence-backed owner aynı değerde conflict olur; claim ve gate policy kaydı açık kalır", () => {
    const text = requireManifest();
    const { api } = loadCloudInternal();
    const before = { physicalKey: "a_b@c.co_nexusTheme", value: "true" };
    const attestation = {
      independentlyValidated: true,
      issuedBeforeClaim: true,
      uid: "u1",
      physicalKey: before.physicalKey,
      logicalKey: "nexusTheme",
      value: "true",
    };
    const evidence = {
      claimantUid: "u1",
      logicalKey: "nexusTheme",
      freshReauth: true,
      before,
      current: { ...before },
      attestations: [attestation, { ...attestation, uid: "u2" }],
    };

    expect(api.evaluateStateV2ClaimEvidence(evidence)).toEqual({
      ok: false,
      code: "claim_conflict",
    });
    expect(api.evaluateStateV2ClaimEvidence({ ...evidence, attestations: [] })).toEqual({
      ok: false,
      code: "evidence_required",
    });
    expect(entryBody(text, "CLAIM")).toContain("- Status: C-REQUIRED");
    expect(entryBody(text, "CLIENT-GATE")).toContain("- Status: C-REQUIRED");
  });
});
