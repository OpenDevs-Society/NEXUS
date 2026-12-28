import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "src", "app");
const LOGIN = readFileSync(join(APP, "login-page.js"), "utf8");
const LOGIN_HTML = readFileSync(join(APP, "nexus-login.html"), "utf8");
const REGISTER = readFileSync(join(APP, "nexus-register-oauth.js"), "utf8");
const REGISTER_PAGE = readFileSync(join(APP, "nexus-register-page.js"), "utf8");
const ACCOUNT_SECURITY = readFileSync(join(APP, "nexus-account-security-page.js"), "utf8");
const CLOUD_SYNC = readFileSync(join(APP, "cloud-sync.js"), "utf8");
const AUTH = readFileSync(join(APP, "auth.js"), "utf8");

function makeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: unknown) => void map.set(key, String(value)),
    removeItem: (key: string) => void map.delete(key),
  };
}

function fakeElement(hidden = false) {
  const classes = new Set<string>(hidden ? ["hidden"] : []);
  return {
    classList: {
      add: (...names: string[]) => names.forEach((name) => classes.add(name)),
      remove: (...names: string[]) => names.forEach((name) => classes.delete(name)),
      contains: (name: string) => classes.has(name),
    },
    addEventListener: vi.fn(),
    appendChild: vi.fn(),
    focus: vi.fn(),
    textContent: "",
    className: "",
    value: "",
    disabled: false,
  };
}

function storageApi(storage: ReturnType<typeof makeStorage>) {
  return {
    set: (key: string, value: unknown) => storage.setItem(key, value),
    get: (key: string) => storage.getItem(key),
  };
}

function loginHarness(options: {
  needs: () => Promise<boolean>;
  pending?: boolean;
  enrolled?: boolean;
}) {
  const storage = makeStorage();
  if (options.pending) storage.setItem("nexusMfaPending", "1");
  if (options.enrolled) storage.setItem("nexusMfaEnrolled", "1");
  storage.setItem("nexusSessionAal", "aal1");
  const elements: Record<string, ReturnType<typeof fakeElement>> = {
    "login-fields": fakeElement(),
    "login-error": fakeElement(true),
    "mfa-step": fakeElement(true),
    "mfa-cancel": fakeElement(),
  };
  const syncAll = vi.fn(() => Promise.resolve());
  const cloud = {
    enabled: () => true,
    googleAvailable: () => false,
    hashError: () => null,
    completeOAuthFromHash: vi.fn(() => Promise.resolve(null)),
    needsSecondFactor: vi.fn(options.needs),
    syncAll,
    assertMfaClear: vi.fn(),
  };
  const location = { href: "nexus-login.html" };
  const win = { nexusCloud: cloud, location, addEventListener: vi.fn() };
  const document = {
    getElementById: (id: string) => elements[id] || null,
    createElement: () => fakeElement(),
    createTextNode: (text: string) => ({ text }),
  };
  const api = storageApi(storage);
  const load = new Function(
    "window",
    "document",
    "localStorage",
    "lucide",
    "nexusSetItem",
    "nexusGetItem",
    "nexusT",
    `${LOGIN}\nreturn { afterCloudSession, cancelMfa };`,
  );
  const fns = load(
    win,
    document,
    storage,
    { createIcons: vi.fn() },
    api.set,
    api.get,
    (tr: string) => tr,
  ) as { afterCloudSession: (session: unknown) => Promise<void>; cancelMfa: () => void };
  return { storage, elements, cloud, syncAll, location, fns };
}

function registerHarness(needs: () => Promise<boolean>) {
  const storage = makeStorage();
  const elements: Record<string, ReturnType<typeof fakeElement>> = {
    "google-login-btn": fakeElement(),
    "error-message": fakeElement(),
  };
  const syncAll = vi.fn(() => Promise.resolve());
  const replace = vi.fn();
  const cloud = {
    enabled: () => true,
    googleAvailable: () => false,
    hashError: () => null,
    completeOAuthFromHash: vi.fn(() => Promise.resolve({ email: "a@b.co", name: "A", avatar: "" })),
    needsSecondFactor: vi.fn(needs),
    syncAll,
    assertMfaClear: vi.fn(),
  };
  const win = { nexusCloud: cloud, location: { replace }, addEventListener: vi.fn() };
  const document = {
    getElementById: (id: string) => elements[id] || null,
    createElement: () => fakeElement(),
  };
  const api = storageApi(storage);
  const load = new Function(
    "window",
    "document",
    "localStorage",
    "nexusSetItem",
    "nexusGetItem",
    REGISTER,
  );
  load(win, document, storage, api.set, api.get);
  return { storage, elements, cloud, syncAll, replace };
}

function registerPageHarness(needs: () => Promise<boolean>) {
  const storage = makeStorage();
  const elements: Record<string, ReturnType<typeof fakeElement>> = {
    "register-name": fakeElement(),
    "register-email": fakeElement(),
    "register-password": fakeElement(),
    "register-confirm-password": fakeElement(),
    "register-submit": fakeElement(),
    "register-back": fakeElement(),
    "error-message": fakeElement(),
  };
  elements["register-name"].value = "Ada";
  elements["register-email"].value = "a@b.co";
  elements["register-password"].value = "parola-123";
  elements["register-confirm-password"].value = "parola-123";
  const replace = vi.fn();
  const location = { replace, href: "nexus-register.html" };
  const syncAll = vi.fn(() => Promise.resolve());
  const cloud = {
    enabled: () => true,
    signUp: vi.fn(() =>
      Promise.resolve({
        session: { email: "a@b.co", accessToken: "aal1", name: "Ada", avatar: "" },
        needsConfirmation: false,
      }),
    ),
    needsSecondFactor: vi.fn(needs),
    syncAll,
    assertMfaClear: vi.fn(),
  };
  const win = {
    nexusCloud: cloud,
    nexusLocalPassword: { exists: vi.fn(() => false), set: vi.fn() },
    location,
  };
  const document = { getElementById: (id: string) => elements[id] || null };
  const api = storageApi(storage);
  const load = new Function(
    "window",
    "document",
    "localStorage",
    "nexusSetItem",
    "nexusGetItem",
    "history",
    "location",
    `${REGISTER_PAGE}\nreturn { doRegister };`,
  );
  const fns = load(
    win,
    document,
    storage,
    api.set,
    api.get,
    { length: 0, back: vi.fn() },
    location,
  ) as { doRegister: () => void };
  return { storage, elements, cloud, syncAll, replace, fns };
}

function runAuthGuardWindow(storage: ReturnType<typeof makeStorage>): any {
  const replace = vi.fn();
  const win: Record<string, unknown> = {
    Capacitor: { isNativePlatform: () => true },
    location: { pathname: "/nexus-home.html", search: "", hash: "", replace },
  };
  win.self = win;
  win.top = win;
  win.parent = win;
  const load = new Function("window", "document", "localStorage", "sessionStorage", AUTH);
  load(win, {}, storage, makeStorage());
  return win;
}

function runHomeAuthGuard(storage: ReturnType<typeof makeStorage>) {
  return runAuthGuardWindow(storage).location.replace;
}

async function flushPromises() {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("MFA factor lookup fails closed", () => {
  it("login never enters the app when factor discovery rejects on a fresh device", async () => {
    const harness = loginHarness({ needs: () => Promise.reject(new Error("factor offline")) });

    await expect(
      harness.fns.afterCloudSession({ email: "a@b.co", accessToken: "aal1" }),
    ).rejects.toThrow("factor offline");
    expect(harness.syncAll).not.toHaveBeenCalled();
    expect(harness.location.href).toBe("nexus-login.html");
  });

  it("login does not swallow the continuing sync barrier or navigate home", async () => {
    const harness = loginHarness({ needs: () => Promise.resolve(false) });
    harness.cloud.syncAll.mockImplementation(() =>
      Promise.reject(Object.assign(new Error("MFA required"), { code: "mfa_required" })),
    );

    await expect(
      harness.fns.afterCloudSession({ email: "a@b.co", accessToken: "aal1" }),
    ).rejects.toMatchObject({ code: "mfa_required" });
    expect(harness.location.href).toBe("nexus-login.html");
  });

  it("login rechecks the barrier immediately before navigation", async () => {
    const harness = loginHarness({ needs: () => Promise.resolve(false) });
    harness.cloud.assertMfaClear.mockImplementation(() => {
      throw Object.assign(new Error("MFA required"), { code: "mfa_required" });
    });

    await expect(
      harness.fns.afterCloudSession({ email: "a@b.co", accessToken: "aal1" }),
    ).rejects.toMatchObject({ code: "mfa_required" });
    expect(harness.location.href).toBe("nexus-login.html");
  });

  it("login passes the expected session to the final guard before entering home", async () => {
    const harness = loginHarness({ needs: () => Promise.resolve(false) });
    const session = { email: "a@b.co", accessToken: "aal1" };

    await harness.fns.afterCloudSession(session);

    expect(harness.cloud.assertMfaClear).toHaveBeenCalledWith(session);
    expect(harness.location.href).toBe("nexus-home.html");
  });

  it("register OAuth shows the error and never syncs or navigates home on rejection", async () => {
    const harness = registerHarness(() => Promise.reject(new Error("factor offline")));
    await flushPromises();

    expect(harness.syncAll).not.toHaveBeenCalled();
    expect(harness.replace).not.toHaveBeenCalledWith("nexus-home.html");
    expect(harness.elements["error-message"].textContent).toContain("factor offline");
  });

  it("register OAuth does not swallow the continuing sync barrier", async () => {
    const harness = registerHarness(() => Promise.resolve(false));
    harness.syncAll.mockImplementation(() =>
      Promise.reject(Object.assign(new Error("MFA required"), { code: "mfa_required" })),
    );
    await flushPromises();

    expect(harness.replace).not.toHaveBeenCalledWith("nexus-home.html");
    expect(harness.elements["error-message"].textContent).toContain("MFA required");
  });

  it("register OAuth rechecks the barrier immediately before navigation", async () => {
    const harness = registerHarness(() => Promise.resolve(false));
    harness.cloud.assertMfaClear.mockImplementation(() => {
      throw Object.assign(new Error("MFA required"), { code: "mfa_required" });
    });
    await flushPromises();

    expect(harness.replace).not.toHaveBeenCalledWith("nexus-home.html");
    expect(harness.elements["error-message"].textContent).toContain("MFA required");
  });

  it("register OAuth still enters the app after a successful no-MFA result", async () => {
    const harness = registerHarness(() => Promise.resolve(false));
    await flushPromises();

    expect(harness.syncAll).toHaveBeenCalledTimes(1);
    expect(harness.cloud.assertMfaClear).toHaveBeenCalledWith(
      expect.objectContaining({ email: "a@b.co" }),
    );
    expect(harness.replace).toHaveBeenCalledWith("nexus-home.html");
  });

  it("email/password registration proves MFA before any sync or home navigation", async () => {
    const harness = registerPageHarness(() => Promise.resolve(true));
    harness.fns.doRegister();
    await flushPromises();

    expect(harness.cloud.needsSecondFactor).toHaveBeenCalledTimes(1);
    expect(harness.syncAll).not.toHaveBeenCalled();
    expect(harness.replace).toHaveBeenCalledWith("nexus-login.html");
    expect(harness.replace).not.toHaveBeenCalledWith("nexus-home.html");
  });

  it("email/password registration rechecks the barrier immediately before home", async () => {
    const harness = registerPageHarness(() => Promise.resolve(false));
    harness.cloud.assertMfaClear.mockImplementation(() => {
      throw Object.assign(new Error("MFA required"), { code: "mfa_required" });
    });
    harness.fns.doRegister();
    await flushPromises();

    expect(harness.syncAll).toHaveBeenCalledTimes(1);
    expect(harness.replace).not.toHaveBeenCalledWith("nexus-home.html");
    expect(harness.elements["error-message"].textContent).toContain("MFA required");
  });

  it("email/password registration still enters home after a proven no-MFA result", async () => {
    const harness = registerPageHarness(() => Promise.resolve(false));
    harness.fns.doRegister();
    await flushPromises();

    expect(harness.syncAll).toHaveBeenCalledTimes(1);
    expect(harness.cloud.assertMfaClear).toHaveBeenCalledWith(
      expect.objectContaining({ accessToken: "aal1" }),
    );
    expect(harness.replace).toHaveBeenCalledWith("nexus-home.html");
  });

  it("account deletion uses the pinned central API and proves local cleanup before success", () => {
    expect(ACCOUNT_SECURITY).toContain("cloud.deleteAccount()");
    expect(ACCOUNT_SECURITY).toContain("'local-cleanup'");
    expect(ACCOUNT_SECURITY).toContain("'delete-uncertain'");
    expect(ACCOUNT_SECURITY).not.toMatch(/fetch\(cfg\.url[\s\S]{0,120}delete-account/);
    expect(CLOUD_SYNC).toContain('api("/functions/v1/delete-account"');
    expect(CLOUD_SYNC).toContain("if (deleteSent");
    expect(CLOUD_SYNC).toContain("signOut(initial)");
    expect(CLOUD_SYNC).toContain("clearLocalAccountData(target)");
  });

  it("account deletion pins its target before REST and revalidates the owner after the response", () => {
    const start = CLOUD_SYNC.indexOf("function deleteAccount()");
    const target = CLOUD_SYNC.indexOf("target = { email: spelling", start);
    const request = CLOUD_SYNC.indexOf('api("/functions/v1/delete-account"', start);
    const revalidate = CLOUD_SYNC.indexOf("var latestMatches", request);
    const cleanup = CLOUD_SYNC.indexOf("clearLocalAccountData(target)", revalidate);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(target).toBeGreaterThan(start);
    expect(request).toBeGreaterThan(target);
    expect(revalidate).toBeGreaterThan(request);
    expect(cleanup).toBeGreaterThan(revalidate);
    expect(CLOUD_SYNC).toContain("sameAccount(initial, latest)");
    expect(ACCOUNT_SECURITY).not.toContain("deleteTarget");
  });

  it("local password removal clears current and legacy credentials only for the target", () => {
    const storage = makeStorage();
    storage.setItem("nexus_pw_a@b.co", "v2:salt:hash");
    storage.setItem("nexus_mock_pw_A@B.co", "legacy-raw");
    storage.setItem("nexus_mock_pw_a@b.co", "legacy-canonical");
    storage.setItem("nexus_pw_other@b.co", "v2:salt:other");
    const win = runAuthGuardWindow(storage);

    expect(win.nexusLocalPassword.remove("A@B.co")).toBe(true);
    expect(storage.getItem("nexus_pw_a@b.co")).toBeNull();
    expect(storage.getItem("nexus_mock_pw_A@B.co")).toBeNull();
    expect(storage.getItem("nexus_mock_pw_a@b.co")).toBeNull();
    expect(storage.getItem("nexus_pw_other@b.co")).toBe("v2:salt:other");
  });

  it("unknown pending state does not claim that an MFA form is available", () => {
    const harness = loginHarness({ needs: () => Promise.resolve(false), pending: true });

    expect(harness.elements["mfa-step"].classList.contains("hidden")).toBe(true);
    expect(harness.elements["login-fields"].classList.contains("hidden")).toBe(false);
    expect(harness.elements["login-error"].classList.contains("hidden")).toBe(false);
    expect(harness.elements["login-error"].textContent).toContain("İkinci adım durumu");
  });

  it("known enrolled pending state still shows the MFA form", () => {
    const harness = loginHarness({
      needs: () => Promise.resolve(true),
      pending: true,
      enrolled: true,
    });

    expect(harness.elements["mfa-step"].classList.contains("hidden")).toBe(false);
    expect(harness.elements["login-fields"].classList.contains("hidden")).toBe(true);
  });

  it("auth guard redirects to login instead of failing open on storage read errors", () => {
    const storage = makeStorage();
    storage.getItem = () => {
      throw new Error("storage denied");
    };

    const replace = runHomeAuthGuard(storage);
    expect(replace).toHaveBeenCalledWith("nexus-login.html");
  });

  it("auth guard sends a cleared cloud user to login instead of local home", () => {
    const storage = makeStorage();
    storage.setItem("nexusEverLoggedIn", "1");

    const replace = runHomeAuthGuard(storage);
    expect(replace).toHaveBeenCalledWith("nexus-login.html");
    expect(replace).not.toHaveBeenCalledWith("nexus-home.html");
  });

  it("auth guard reload blocks missing or mismatched exact-token assurance", () => {
    for (const marker of [null, "another-token"]) {
      const storage = makeStorage();
      storage.setItem("nexusCurrentUser", "a@b.co");
      storage.setItem("nexusEverLoggedIn", "1");
      storage.setItem("nexusCloudSessionOwner", "a@b.co");
      storage.setItem(
        "a@b.co_nexusCloudSession",
        JSON.stringify({ accessToken: "tok-1", userId: "u1", email: "a@b.co" }),
      );
      if (marker) storage.setItem("nexusMfaAssuredToken", marker);

      const replace = runHomeAuthGuard(storage);
      expect(replace).toHaveBeenCalledWith("nexus-login.html");
      expect(storage.getItem("nexusMfaPending")).toBe("1");
    }
  });

  it("auth guard reload allows only the exact assured token", () => {
    const storage = makeStorage();
    storage.setItem("nexusCurrentUser", "a@b.co");
    storage.setItem("nexusEverLoggedIn", "1");
    storage.setItem("nexusCloudSessionOwner", "a@b.co");
    storage.setItem(
      "a@b.co_nexusCloudSession",
      JSON.stringify({ accessToken: "tok-1", userId: "u1", email: "a@b.co" }),
    );
    storage.setItem("nexusMfaAssuredToken", "tok-1");

    const replace = runHomeAuthGuard(storage);
    expect(replace).not.toHaveBeenCalled();
    expect(storage.getItem("nexusMfaPending")).toBeNull();
  });

  it("auth guard does not treat another user's pointer as a local account's cloud session", () => {
    const storage = makeStorage();
    storage.setItem("nexusCurrentUser", "local@b.co");
    storage.setItem("nexusEverLoggedIn", "1");
    storage.setItem("nexusCloudSessionOwner", "old@b.co");
    storage.setItem(
      "old@b.co_nexusCloudSession",
      JSON.stringify({ accessToken: "old-token", userId: "old", email: "old@b.co" }),
    );

    const replace = runHomeAuthGuard(storage);
    expect(replace).not.toHaveBeenCalled();
  });

  it("cancel cannot clear an unknown AAL1 pending guard before reload", () => {
    const harness = loginHarness({ needs: () => Promise.resolve(false), pending: true });
    expect(LOGIN_HTML).toMatch(/<button[^>]*id="mfa-cancel"/);
    const button = harness.elements["mfa-cancel"];
    const registration = button.addEventListener.mock.calls.find((call) => call[0] === "click");
    expect(registration).toBeTruthy();
    if (!registration) throw new Error("cancel click handler is not wired");
    registration[1]();
    harness.storage.setItem("nexusCurrentUser", "a@b.co");
    harness.storage.setItem("nexusEverLoggedIn", "1");

    const replace = runHomeAuthGuard(harness.storage);
    expect(replace).toHaveBeenCalledWith("nexus-login.html");
  });
});
