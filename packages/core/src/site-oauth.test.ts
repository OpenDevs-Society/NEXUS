import { describe, expect, it } from "vitest";
import { Buffer } from "node:buffer";
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SITE = readFileSync(join(ROOT, "www", "public", "assets", "site.js"), "utf8");
const STATE_KEY = "nexusSiteOAuthState";
const SESSION_KEY = "nexus_cloud_session";
const NOW = 1_800_000_000_000;

function extractFunction(source: string, name: string): string {
  const start = source.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`Function not found: ${name}`);
  const opening = source.indexOf("{", start);
  if (opening < 0) throw new Error(`Function body not found: ${name}`);
  let depth = 0;
  let quote = "";
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  for (let index = opening; index < source.length; index++) {
    const char = source[index];
    const next = source[index + 1] || "";
    if (lineComment) {
      if (char === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === "/" && next === "/") {
      lineComment = true;
      index++;
      continue;
    }
    if (char === "/" && next === "*") {
      blockComment = true;
      index++;
      continue;
    }
    if (char === "'" || char === '"' || char === "`") {
      quote = char;
      continue;
    }
    if (char === "{") depth++;
    if (char === "}") {
      depth--;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }
  throw new Error(`Function end not found: ${name}`);
}

function callbackFunction(source: string): string {
  if (source.includes("function nxHandleOAuthCallback(")) {
    return extractFunction(source, "nxHandleOAuthCallback");
  }
  const start = source.indexOf("/* OAuth / Google");
  const end = source.indexOf("// Whop", start);
  if (start < 0 || end < 0) throw new Error("Hosted OAuth callback block not found");
  return `function nxHandleOAuthCallback(){\n${source.slice(start, end)}\n}`;
}

function jwt(payload: Record<string, unknown>): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "none", typ: "JWT" })}.${encode(payload)}.unsigned`;
}

function response(body: unknown, ok = true) {
  return {
    ok,
    status: ok ? 200 : 400,
    json: () => Promise.resolve(body),
  };
}

function element(value = "") {
  return {
    value,
    style: {} as Record<string, string>,
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {},
    innerHTML: "",
    textContent: "",
    disabled: false,
  };
}

type FetchCall = { url: string; options: any };
type FetchHandler = (url: string, options: any, call: FetchCall) => Promise<any>;

function loadRuntime(
  options: {
    search?: string;
    hash?: string;
    stored?: Record<string, string>;
    confirm?: (message: string) => boolean;
    elements?: Record<string, any>;
    fetch?: FetchHandler;
    historyError?: boolean;
    failSet?: string;
    crypto?: any;
  } = {},
) {
  const values = new Map<string, string>(Object.entries(options.stored || {}));
  const operations: Array<{ type: string; key: string; value?: string }> = [];
  const timeline: string[] = [];
  const fetchCalls: FetchCall[] = [];
  const replacements: string[] = [];
  const navigations: string[] = [];
  const alerts: any[][] = [];
  const recoveryShows: number[] = [];
  const prompts: any[][] = [];
  const clock = { now: NOW };
  let fetchHandler: FetchHandler = options.fetch || (() => Promise.resolve(response({})));
  const localStorage = {
    getItem(key: string) {
      return values.has(key) ? values.get(key)! : null;
    },
    setItem(key: string, value: string) {
      const text = String(value);
      if (options.failSet === key) throw new Error(`Injected storage failure: ${key}`);
      operations.push({ type: "set", key, value: text });
      timeline.push(`storage:${key}`);
      values.set(key, text);
    },
    removeItem(key: string) {
      operations.push({ type: "remove", key });
      timeline.push(`storage:${key}`);
      values.delete(key);
    },
  };
  const location: Record<string, any> = {
    origin: "https://nexus.local",
    pathname: "/",
    search: options.search || "",
    hash: options.hash || "",
  };
  let href = `https://nexus.local/${location.search}${location.hash}`;
  Object.defineProperty(location, "href", {
    get: () => href,
    set: (value: string) => {
      href = String(value);
      navigations.push(href);
    },
  });
  const history = {
    replaceState(_state: unknown, _title: unknown, url: string) {
      if (options.historyError) throw new Error("Injected history failure");
      replacements.push(String(url));
    },
  };
  const document = {
    documentElement: { lang: "en", getAttribute: () => "light" },
    hidden: true,
    getElementById: (id: string) => options.elements?.[id] || null,
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const config = { url: "https://cloud.example", anonKey: "anon-key" };
  const context: Record<string, any> = {
    window: null,
    document,
    localStorage,
    sessionStorage: localStorage,
    location,
    history,
    navigator: { userAgent: "test" },
    URL,
    URLSearchParams,
    TextDecoder,
    Uint8Array,
    Buffer,
    crypto: options.crypto === undefined ? webcrypto : options.crypto,
    btoa: (value: string) => Buffer.from(value, "binary").toString("base64"),
    atob: (value: string) => Buffer.from(value, "base64").toString("binary"),
    fetch: (url: string, fetchOptions: any = {}) => {
      const call = { url: String(url), options: fetchOptions };
      fetchCalls.push(call);
      const method = String(fetchOptions.method || "GET").toUpperCase();
      timeline.push(`fetch:${method}`);
      return fetchHandler(call.url, fetchOptions, call);
    },
    nxU: (value: string) => value,
    nxFixMojibake: (value: string) => value,
    nxCloudConfig: () => config,
    nxCloudSession: () => {
      try {
        return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      } catch {
        return null;
      }
    },
    nxAuthUnavailableMsg: () => "unavailable",
    nxAuthUnavailable: () => alerts.push(["unavailable", "Unavailable", "warning"]),
    nxShowAlert: (...args: any[]) => alerts.push(args),
    nxShowPrompt: (...args: any[]) => prompts.push(args),
    nxShowRecovery: () => recoveryShows.push(Date.now()),
    nxUpdateNavAuth() {},
    nxOpenAuthModal() {},
    nxCloseAuthModal() {},
    nxLockScroll() {},
    nxUnlockScroll() {},
    nxRecoveryToken: null,
    nxRecoveryRefresh: null,
    nxRecoveryEmail: "",
    nxRecoveryImage: null,
    nxRecoveryUserId: "",
    nxAuthMode: "login",
    setTimeout: () => 1,
    clearTimeout() {},
  };
  class MockDate extends Date {
    static override now() {
      return clock.now;
    }
  }
  context.Date = MockDate;
  context.window = {
    location,
    history,
    localStorage,
    crypto: options.crypto === undefined ? webcrypto : options.crypto,
    NEXUS_CLOUD: config,
    nxU: context.nxU,
    confirm: (message: string) => options.confirm?.(message) === true,
  };
  context.confirm = context.window.confirm;

  const names = [
    ...SITE.matchAll(
      /^function (nx(?:OAuth[A-Za-z0-9_]*|HandleOAuthCallback|GoogleLogin|SubmitRecovery|SubmitAuth|DecodeJwt|ForgotPassword|SendPasswordReset))\(/gm,
    ),
  ].map((match) => match[1]);
  const functions = names.map((name) => extractFunction(SITE, name));
  if (!names.includes("nxHandleOAuthCallback")) functions.push(callbackFunction(SITE));
  runInNewContext(functions.join("\n"), context);

  return {
    context,
    values,
    operations,
    timeline,
    fetchCalls,
    replacements,
    navigations,
    alerts,
    recoveryShows,
    prompts,
    clock,
    setFetch(handler: FetchHandler) {
      fetchHandler = handler;
    },
    writes(key?: string) {
      return operations.filter((operation) => !key || operation.key === key);
    },
  };
}

async function settle() {
  for (let index = 0; index < 30; index++) await Promise.resolve();
}

async function invoke(runtime: ReturnType<typeof loadRuntime>, name: string, ...args: any[]) {
  await runtime.context[name](...args);
  await settle();
}

function storedState(value: string, at = NOW) {
  return JSON.stringify({ value, at });
}

function authHeader(call: FetchCall | undefined) {
  return call?.options?.headers?.Authorization || call?.options?.headers?.authorization || "";
}

describe("hosted marketing-site OAuth security", () => {
  it("binds Google redirect to a cryptographic stored state", () => {
    const runtime = loadRuntime();
    runtime.context.nxGoogleLogin();

    expect(runtime.navigations).toHaveLength(1);
    const authorize = new URL(runtime.navigations[0]);
    const redirect = new URL(authorize.searchParams.get("redirect_to") || "");
    const state = redirect.searchParams.get("nx_state") || "";
    expect(state).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Buffer.from(state, "base64url")).toHaveLength(32);
    expect(JSON.parse(runtime.values.get(STATE_KEY) || "null")).toEqual({
      value: state,
      at: NOW,
    });
  });

  it("validates provider state and exact bearer before writing, then rejects replay", async () => {
    const token = jwt({ sub: "user-1", email: "claim@example.com" });
    const runtime = loadRuntime({
      search: "?keep=query&nx_state=state-1",
      hash: `#access_token=${token}&refresh_token=refresh-1&type=google&nx_state=state-1&keep=hash`,
      stored: { [STATE_KEY]: storedState("state-1") },
      fetch: (url, options) => {
        expect(url).toBe("https://cloud.example/auth/v1/user");
        expect(options.method || "GET").toBe("GET");
        expect(authHeader({ url, options })).toBe(`Bearer ${token}`);
        return Promise.resolve(
          response({ id: "user-1", email: "server@example.com", user_metadata: {} }),
        );
      },
    });

    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.fetchCalls).toHaveLength(1);
    expect(runtime.values.get(STATE_KEY) ?? null).toBeNull();
    expect(runtime.timeline.indexOf(`storage:${STATE_KEY}`)).toBeLessThan(
      runtime.timeline.indexOf("fetch:GET"),
    );
    expect(JSON.parse(runtime.values.get(SESSION_KEY) || "null")).toMatchObject({
      accessToken: token,
      refreshToken: "refresh-1",
      userId: "user-1",
      email: "server@example.com",
    });
    expect(runtime.values.get("nexusCurrentUser")).toBe("server@example.com");
    expect(runtime.replacements.at(-1)).toBe("/?keep=query#keep=hash");

    const writesAfterFirst = runtime.writes(SESSION_KEY).length;
    await invoke(runtime, "nxHandleOAuthCallback");
    expect(runtime.fetchCalls).toHaveLength(1);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(writesAfterFirst);
  });

  it("rejects mismatched and expired state without a server request or session write", async () => {
    for (const test of [
      { name: "mismatch", stored: storedState("expected"), callback: "wrong" },
      { name: "expired", stored: storedState("state", NOW - 600_001), callback: "state" },
    ]) {
      const token = jwt({ sub: "user-1" });
      const runtime = loadRuntime({
        hash: `#access_token=${token}&type=google&nx_state=${test.callback}`,
        stored: { [STATE_KEY]: test.stored },
      });
      await invoke(runtime, "nxHandleOAuthCallback");
      expect(runtime.fetchCalls, test.name).toHaveLength(0);
      expect(runtime.writes(SESSION_KEY), test.name).toHaveLength(0);
      expect(runtime.values.get(STATE_KEY) ?? null, test.name).toBeNull();
    }
  });

  it("rejects conflicting query and fragment security values but preserves unrelated parameters", async () => {
    const token = jwt({ sub: "user-1" });
    const runtime = loadRuntime({
      search: "?nx_state=state-a&keep=query&keep=query-2",
      hash: `#access_token=${token}&type=google&nx_state=state-b&keep=hash`,
      stored: { [STATE_KEY]: storedState("state-a") },
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.fetchCalls).toHaveLength(0);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.values.get(STATE_KEY) ?? null).toBeNull();
    expect(runtime.replacements.at(-1)).toBe("/?keep=query&keep=query-2#keep=hash");
  });

  it("requires explicit confirmation for a stateless email callback, including a relabeled provider token", async () => {
    const token = jwt({
      sub: "user-1",
      app_metadata: { provider: "google" },
    });
    const denied = loadRuntime({
      hash: `#access_token=${token}&type=email&keep=1`,
      confirm: () => false,
    });
    await invoke(denied, "nxHandleOAuthCallback");
    expect(denied.fetchCalls).toHaveLength(0);
    expect(denied.writes(SESSION_KEY)).toHaveLength(0);
    expect(denied.replacements.at(-1)).toBe("/#keep=1");

    const accepted = loadRuntime({
      hash: `#access_token=${token}&type=email`,
      confirm: () => true,
      fetch: () => Promise.resolve(response({ id: "user-1", email: "server@example.com" })),
    });
    await invoke(accepted, "nxHandleOAuthCallback");
    expect(accepted.fetchCalls).toHaveLength(1);
    expect(accepted.writes(SESSION_KEY)).toHaveLength(1);
  });

  it("does not let confirmation or cleanup absorb a newer account image", async () => {
    const token = jwt({ sub: "user-1" });
    const runtime = loadRuntime({
      hash: `#access_token=${token}&type=signup`,
      stored: { nexusCurrentUser: "old@example.com" },
      confirm: () => {
        runtime.values.set("nexusCurrentUser", "new@example.com");
        return true;
      },
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.fetchCalls).toHaveLength(0);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.values.get("nexusCurrentUser")).toBe("new@example.com");
  });

  it("routes invite through confirmed server validation and password setup without a session", async () => {
    const token = jwt({ sub: "user-1", email: "claim@example.com" });
    const runtime = loadRuntime({
      search: `?access_token=${token}&type=invite&refresh_token=query-refresh&keep=query`,
      hash: "#keep=hash",
      confirm: () => true,
      fetch: (url, options) => {
        expect(url).toBe("https://cloud.example/auth/v1/user");
        expect(authHeader({ url, options })).toBe(`Bearer ${token}`);
        return Promise.resolve(response({ id: "user-1", email: "invited@example.com" }));
      },
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.recoveryShows).toHaveLength(1);
    expect(runtime.context.nxRecoveryToken).toBe(token);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.writes("nexusCurrentUser")).toHaveLength(0);
    expect(runtime.replacements.at(-1)).toBe("/?keep=query#keep=hash");
    expect(runtime.replacements.at(-1)).not.toContain("access_token");
    expect(runtime.replacements.at(-1)).not.toContain("refresh_token");
  });

  it("validates the exact recovery bearer before password PUT and again before session write", async () => {
    const token = jwt({ sub: "user-1" });
    const elements = {
      nxRecoveryPassword: element("new-password"),
      nxRecoveryPassword2: element("new-password"),
      nxRecoverySubmitBtn: element(),
      nxRecoveryAlert: element(),
    };
    const runtime = loadRuntime({ elements });
    runtime.context.nxRecoveryToken = token;
    runtime.context.nxRecoveryRefresh = "refresh-1";
    runtime.context.nxRecoveryEmail = "server@example.com";
    runtime.setFetch((url, options) => {
      const method = String(options.method || "GET").toUpperCase();
      expect(url).toBe("https://cloud.example/auth/v1/user");
      expect(authHeader({ url, options })).toBe(`Bearer ${token}`);
      if (method === "PUT") {
        expect(JSON.parse(options.body)).toEqual({ password: "new-password" });
        return Promise.resolve(response({ id: "user-1", email: "server@example.com" }));
      }
      return Promise.resolve(response({ id: "user-1", email: "server@example.com" }));
    });

    await invoke(runtime, "nxSubmitRecovery", { preventDefault() {} });

    expect(
      runtime.fetchCalls.map((call) => String(call.options.method || "GET").toUpperCase()),
    ).toEqual(["GET", "PUT", "GET"]);
    const putIndex = runtime.timeline.indexOf("fetch:PUT");
    const lastGetIndex = runtime.timeline.lastIndexOf("fetch:GET");
    const sessionIndex = runtime.timeline.indexOf(`storage:${SESSION_KEY}`);
    expect(putIndex).toBeGreaterThan(runtime.timeline.indexOf("fetch:GET"));
    expect(lastGetIndex).toBeGreaterThan(putIndex);
    expect(sessionIndex).toBeGreaterThan(lastGetIndex);
    expect(JSON.parse(runtime.values.get(SESSION_KEY) || "null")).toMatchObject({
      userId: "user-1",
      email: "server@example.com",
      accessToken: token,
    });
  });

  it("validates a password-grant bearer with GET before writing the hosted session", async () => {
    const token = jwt({ sub: "user-1" });
    const elements = {
      nxAuthEmail: element("login@example.com"),
      nxAuthPassword: element("password"),
      nxAuthSubmitBtn: element(),
      nxAuthAlert: element(),
    };
    const runtime = loadRuntime({ elements });
    runtime.setFetch((url, options) => {
      const method = String(options.method || "GET").toUpperCase();
      if (method === "POST") {
        expect(url).toBe("https://cloud.example/auth/v1/token?grant_type=password");
        return Promise.resolve(
          response({
            access_token: token,
            refresh_token: "refresh-1",
            user: { id: "claim-user", email: "claim@example.com" },
          }),
        );
      }
      expect(method).toBe("GET");
      expect(url).toBe("https://cloud.example/auth/v1/user");
      expect(authHeader({ url, options })).toBe(`Bearer ${token}`);
      return Promise.resolve(
        response({ id: "user-1", email: "server@example.com", user_metadata: {} }),
      );
    });

    await invoke(runtime, "nxSubmitAuth", { preventDefault() {} });

    expect(
      runtime.fetchCalls.map((call) => String(call.options.method || "GET").toUpperCase()),
    ).toEqual(["POST", "GET"]);
    expect(JSON.parse(runtime.values.get(SESSION_KEY) || "null")).toMatchObject({
      userId: "user-1",
      email: "server@example.com",
      accessToken: token,
    });
  });

  it("ignores ordinary page URLs even when they contain duplicate non-callback type values", async () => {
    const runtime = loadRuntime({
      search: "?type=profile&type=account&keep=1",
      hash: "#section",
      stored: { [STATE_KEY]: storedState("pending") },
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.replacements).toHaveLength(0);
    expect(runtime.fetchCalls).toHaveLength(0);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.values.get(STATE_KEY)).toBe(storedState("pending"));
    expect(runtime.alerts).toHaveLength(0);
  });

  it("fails closed when auth cleanup cannot remove the callback URL", async () => {
    const token = jwt({ sub: "user-1" });
    const runtime = loadRuntime({
      hash: `#access_token=${token}&type=google&nx_state=state-1`,
      stored: { [STATE_KEY]: storedState("state-1") },
      historyError: true,
      fetch: () => Promise.resolve(response({ id: "user-1", email: "server@example.com" })),
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.fetchCalls).toHaveLength(0);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.values.get("nexusCurrentUser") ?? null).toBeNull();
  });

  it("revalidates the entry image after an asynchronous server response", async () => {
    const token = jwt({ sub: "user-1" });
    let release!: (value: any) => void;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    const runtime = loadRuntime({
      hash: `#access_token=${token}&type=google&nx_state=state-1`,
      stored: {
        [STATE_KEY]: storedState("state-1"),
        nexusCurrentUser: "old@example.com",
      },
      fetch: () => gate,
    });

    const pending = runtime.context.nxHandleOAuthCallback();
    await settle();
    expect(runtime.fetchCalls).toHaveLength(1);
    runtime.values.set("nexusCurrentUser", "new@example.com");
    release(response({ id: "user-1", email: "server@example.com" }));
    await pending;
    await settle();

    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.values.get("nexusCurrentUser")).toBe("new@example.com");
  });

  it("rejects a server user whose id does not match the bearer subject", async () => {
    const token = jwt({ sub: "user-1" });
    const runtime = loadRuntime({
      hash: `#access_token=${token}&type=google&nx_state=state-1`,
      stored: { [STATE_KEY]: storedState("state-1") },
      fetch: () => Promise.resolve(response({ id: "user-2", email: "attacker@example.com" })),
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.fetchCalls).toHaveLength(1);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.values.get("nexusCurrentUser") ?? null).toBeNull();
  });

  it("reports a confirmed password update honestly when the post-PUT session validation fails", async () => {
    const token = jwt({ sub: "user-1" });
    const alert = element();
    const runtime = loadRuntime({
      elements: {
        nxRecoveryPassword: element("new-password"),
        nxRecoveryPassword2: element("new-password"),
        nxRecoverySubmitBtn: element(),
        nxRecoveryAlert: alert,
      },
    });
    runtime.context.nxRecoveryToken = token;
    runtime.setFetch((_url, options) => {
      const method = String(options.method || "GET").toUpperCase();
      if (method === "PUT") return Promise.resolve(response({ id: "user-1" }));
      if (runtime.fetchCalls.length === 3) {
        return Promise.resolve(response({ message: "unavailable" }, false));
      }
      return Promise.resolve(response({ id: "user-1", email: "server@example.com" }));
    });

    await invoke(runtime, "nxSubmitRecovery", { preventDefault() {} });

    expect(
      runtime.fetchCalls.map((call) => String(call.options.method || "GET").toUpperCase()),
    ).toEqual(["GET", "PUT", "GET"]);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(alert.textContent).toContain("password was updated");
    expect(alert.textContent).toContain("sign in");
  });

  it("preserves the signup no-token check-email path without a session write", async () => {
    const runtime = loadRuntime({
      elements: {
        nxAuthEmail: element("new@example.com"),
        nxAuthPassword: element("password"),
        nxAuthSubmitBtn: element(),
        nxAuthAlert: element(),
      },
      fetch: () => Promise.resolve(response({ user: { id: "user-1" } })),
    });
    runtime.context.nxAuthMode = "signup";
    await invoke(runtime, "nxSubmitAuth", { preventDefault() {} });

    expect(runtime.fetchCalls).toHaveLength(1);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.alerts.some((args) => args[1] === "Check Your Email")).toBe(true);
  });

  it("rolls back earlier profile writes when the session write fails", async () => {
    const token = jwt({ sub: "user-1" });
    const runtime = loadRuntime({
      hash: `#access_token=${token}&type=google&nx_state=state-1`,
      stored: {
        [STATE_KEY]: storedState("state-1"),
        nexusCurrentUser: "old@example.com",
        nexusUserName: "Old Name",
      },
      failSet: SESSION_KEY,
      fetch: () =>
        Promise.resolve(
          response({
            id: "user-1",
            email: "server@example.com",
            user_metadata: { full_name: "New Name", avatar_url: "https://img.example/a.png" },
          }),
        ),
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.values.get("nexusCurrentUser")).toBe("old@example.com");
    expect(runtime.values.get("nexusUserName")).toBe("Old Name");
    expect(runtime.values.get("nexusUserAvatar") ?? null).toBeNull();
    expect(runtime.values.get(SESSION_KEY) ?? null).toBeNull();
  });

  it("does not navigate when secure state cannot be created and says so honestly", () => {
    const runtime = loadRuntime({ crypto: null });
    runtime.context.nxGoogleLogin();

    expect(runtime.navigations).toHaveLength(0);
    expect(runtime.values.get(STATE_KEY) ?? null).toBeNull();
    expect(runtime.alerts[0]?.[0]).toMatch(/secure sign-in/i);
  });

  it("does not give unknown callback types a stateless confirmation exemption", async () => {
    const token = jwt({ sub: "user-1" });
    let confirmCalled = false;
    const runtime = loadRuntime({
      hash: `#access_token=${token}&type=unknown`,
      confirm: () => {
        confirmCalled = true;
        return true;
      },
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(confirmCalled).toBe(false);
    expect(runtime.fetchCalls).toHaveLength(0);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
  });

  it("does not claim a recovery email was sent when the server rejects it", async () => {
    const rejected = loadRuntime({
      stored: { nexusCurrentUser: "user@example.com" },
      fetch: () => Promise.resolve(response({ message: "rate limited" }, false)),
    });
    await invoke(rejected, "nxSendPasswordReset");
    expect(rejected.alerts.some((args) => args[2] === "success")).toBe(false);
    expect(rejected.alerts.some((args) => args[2] === "warning")).toBe(true);

    const accepted = loadRuntime({
      stored: { nexusCurrentUser: "user@example.com" },
      fetch: () => Promise.resolve(response({})),
    });
    await invoke(accepted, "nxSendPasswordReset");
    expect(accepted.alerts.some((args) => args[2] === "success")).toBe(true);
  });

  it("checks the recovery response in the forgot-password prompt as well", async () => {
    const rejected = loadRuntime({
      elements: { nxAuthEmail: element("user@example.com") },
      fetch: () => Promise.resolve(response({ message: "invalid email" }, false)),
    });
    rejected.context.nxForgotPassword();
    expect(rejected.prompts).toHaveLength(1);
    await rejected.prompts[0][3]("user@example.com");
    await settle();
    expect(rejected.alerts.some((args) => args[2] === "success")).toBe(false);
    expect(rejected.alerts.some((args) => args[2] === "warning")).toBe(true);

    const accepted = loadRuntime({
      elements: { nxAuthEmail: element("user@example.com") },
      fetch: () => Promise.resolve(response({})),
    });
    accepted.context.nxForgotPassword();
    await accepted.prompts[0][3]("user@example.com");
    await settle();
    expect(accepted.alerts.some((args) => args[2] === "success")).toBe(true);
  });

  it("does not burn pending state or reflect attacker text for a stateless error URL", async () => {
    const runtime = loadRuntime({
      search: "?error=account_deletion&error_description=Call+1-555-0100&keep=1",
      stored: { [STATE_KEY]: storedState("pending") },
    });
    await invoke(runtime, "nxHandleOAuthCallback");

    expect(runtime.values.get(STATE_KEY)).toBe(storedState("pending"));
    expect(runtime.replacements.at(-1)).toBe("/?keep=1");
    expect(runtime.fetchCalls).toHaveLength(0);
    expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
    expect(runtime.alerts.flat().join(" ")).not.toContain("1-555-0100");
    expect(runtime.alerts.flat().join(" ")).not.toContain("account_deletion");
  });

  it("consumes state on error callbacks but never reflects the raw error text", async () => {
    for (const callbackState of ["state-1", "wrong"]) {
      const runtime = loadRuntime({
        search: `?error=access_denied&nx_state=${callbackState}&keep=1`,
        stored: { [STATE_KEY]: storedState("state-1") },
      });
      await invoke(runtime, "nxHandleOAuthCallback");

      expect(runtime.values.get(STATE_KEY) ?? null).toBeNull();
      expect(runtime.replacements.at(-1)).toBe("/?keep=1");
      expect(runtime.fetchCalls).toHaveLength(0);
      expect(runtime.writes(SESSION_KEY)).toHaveLength(0);
      expect(runtime.alerts.flat().join(" ")).not.toContain("access_denied");
    }
  });
});
