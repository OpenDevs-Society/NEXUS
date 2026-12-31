import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const MAIN = join(ROOT, "desktop", "main.cjs");

function extractFunction(source: string, name: string) {
  const start = source.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`Function not found: ${name}`);
  const ends = [
    source.indexOf("\nfunction ", start + 1),
    source.indexOf("\nipcMain.", start + 1),
    source.indexOf("\napp.", start + 1),
    source.indexOf("\nmodule.exports", start + 1),
  ].filter((index) => index >= 0);
  if (!ends.length) throw new Error(`Function end not found: ${name}`);
  return source.slice(start, Math.min(...ends)).trim();
}

function loadOAuthFunctions() {
  const source = readFileSync(MAIN, "utf8");
  const sends: Array<{ channel: string; value: string }> = [];
  const context: Record<string, any> = {
    win: {
      isDestroyed: () => false,
      webContents: {
        send: (channel: string, value: string) => sends.push({ channel, value }),
      },
    },
    pendingOAuthState: "",
    URL,
    URLSearchParams,
  };
  runInNewContext(
    [
      extractFunction(source, "oauthTokenFrom"),
      extractFunction(source, "oauthStateFromAuthorize"),
      extractFunction(source, "oauthLoopbackRedirect"),
      extractFunction(source, "oauthLoopbackRequestAllowed"),
      extractFunction(source, "deliverOAuth"),
    ].join("\n"),
    context,
  );
  return { source, context, sends };
}

function loadLoopbackFlow(authorize: string) {
  const base = loadOAuthFunctions();
  const { context, source } = base;
  const opened: string[] = [];
  let handler: ((req: any, res: any) => void) | undefined;
  const server = {
    port: 0,
    closed: false,
    listen(_port: number, _host: string, callback: () => void) {
      this.port = 4321;
      callback();
    },
    address() {
      return { port: this.port };
    },
    close() {
      this.closed = true;
    },
  };
  context.loopbackServer = null;
  context.pendingOAuthState = "";
  context.win.show = vi.fn();
  context.win.focus = vi.fn();
  context.win.flashFrame = vi.fn();
  context.require = (name: string) => {
    if (name !== "http") throw new Error(`Unexpected require: ${name}`);
    return {
      createServer: (callback: (req: any, res: any) => void) => {
        handler = callback;
        return server;
      },
    };
  };
  context.shell = { openExternal: (url: string) => opened.push(url) };
  context.setTimeout = vi.fn(() => 1);
  runInNewContext(extractFunction(source, "startGoogleAuth"), context);
  context.startGoogleAuth(authorize);
  if (!handler) throw new Error("Loopback handler was not registered");
  return { ...base, context, opened, handler, server };
}

function mockResponse() {
  return {
    status: 0,
    headers: undefined as Record<string, string> | undefined,
    body: "",
    writeHead(status: number, headers: Record<string, string>) {
      this.status = status;
      this.headers = headers;
    },
    end(body: string) {
      this.body = body;
    },
  };
}

describe("desktop OAuth state relay", () => {
  it("oauthTokenFrom query ve fragment parametrelerini birleştirir", () => {
    const { context } = loadOAuthFunctions();
    expect(
      context.oauthTokenFrom(
        "nexus://auth?nx_state=state-1&keep=query#access_token=tok&keep=fragment",
      ),
    ).toBe("nx_state=state-1&keep=query&access_token=tok&keep=fragment");
  });

  it("provider callback yalnız beklenen state ile bir kez deliver edilir", () => {
    const { context, sends } = loadOAuthFunctions();
    context.pendingOAuthState = "state-1";
    const raw = "access_token=tok&refresh_token=ref&nx_state=state-1";

    expect(context.deliverOAuth(raw)).toBe(true);
    expect(sends).toHaveLength(1);
    expect(sends[0]).toEqual({ channel: "oauth:success", value: raw });
    expect(context.deliverOAuth(raw)).toBe(false);
    expect(sends).toHaveLength(1);
  });

  it("yanlış veya eksik provider state deliver edilmez ve pending state tüketilir", () => {
    const { context, sends } = loadOAuthFunctions();
    context.pendingOAuthState = "state-1";
    expect(context.deliverOAuth("access_token=tok&nx_state=wrong")).toBe(false);
    expect(context.pendingOAuthState).toBe("");
    expect(sends).toHaveLength(0);

    context.pendingOAuthState = "state-1";
    expect(context.deliverOAuth("access_token=tok&refresh_token=ref")).toBe(false);
    expect(context.pendingOAuthState).toBe("");
    expect(sends).toHaveLength(0);
  });

  it("state-less e-posta callback renderer'daki açık onaya teslim edilir", () => {
    const { context, sends } = loadOAuthFunctions();
    context.pendingOAuthState = "";

    expect(context.deliverOAuth("access_token=tok&type=magiclink")).toBe(true);
    expect(context.deliverOAuth("access_token=tok&type=invite")).toBe(true);
    expect(sends).toHaveLength(2);
  });

  it("authorize state loopback redirect içine taşınır", () => {
    const { context } = loadOAuthFunctions();
    const authorize = `https://example.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(
      "https://nexus-smarthome.pages.dev/?nx_state=state-1",
    )}`;
    expect(context.oauthStateFromAuthorize(authorize)).toBe("state-1");
    expect(context.oauthLoopbackRedirect(4321, "state-1")).toBe(
      "http://127.0.0.1:4321/oauth-callback?nx_state=state-1",
    );
  });

  it("loopback yalnız aynı Host ve Origin çiftine izin verir", () => {
    const { context } = loadOAuthFunctions();
    expect(
      context.oauthLoopbackRequestAllowed("127.0.0.1:4321", "http://127.0.0.1:4321", 4321),
    ).toBe(true);
    expect(
      context.oauthLoopbackRequestAllowed("127.0.0.1:4321", "https://evil.example", 4321),
    ).toBe(false);
    expect(context.oauthLoopbackRequestAllowed("evil.example", "", 4321)).toBe(false);
  });

  it("startGoogleAuth loopback Origin reddi, state delivery ve replay'i fixture üzerinde uygular", () => {
    const authorize = `https://example.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(
      "https://nexus-smarthome.pages.dev/?nx_state=state-1",
    )}`;
    const { context, opened, handler, sends } = loadLoopbackFlow(authorize);

    expect(opened).toHaveLength(1);
    const target = new URL(opened[0]);
    expect(target.searchParams.get("redirect_to")).toBe(
      "http://127.0.0.1:4321/oauth-callback?nx_state=state-1",
    );
    const requestUrl = "/__oauth_token?access_token=tok&refresh_token=ref&nx_state=state-1";

    const rejected = mockResponse();
    handler(
      { url: requestUrl, headers: { host: "127.0.0.1:4321", origin: "https://evil.example" } },
      rejected,
    );
    expect(rejected.status).toBe(403);
    expect(sends).toHaveLength(0);
    expect(context.pendingOAuthState).toBe("state-1");

    const delivered = mockResponse();
    handler(
      {
        url: requestUrl,
        headers: { host: "127.0.0.1:4321", origin: "http://127.0.0.1:4321" },
      },
      delivered,
    );
    expect(delivered.status).toBe(200);
    expect(JSON.parse(delivered.body).delivered).toBe(true);
    expect(sends).toHaveLength(1);

    const replay = mockResponse();
    handler(
      {
        url: requestUrl,
        headers: { host: "127.0.0.1:4321", origin: "http://127.0.0.1:4321" },
      },
      replay,
    );
    expect(JSON.parse(replay.body).delivered).toBe(false);
    expect(sends).toHaveLength(1);
  });

  it("önceki girişin zaman aşımı yeni denemenin sunucusunu kapatmaz", () => {
    const { context } = loadLoopbackFlow("https://example.supabase.co/auth/v1/authorize");
    const timeout = context.setTimeout.mock.calls[0][0];
    const next = { close: vi.fn() };
    context.loopbackServer = next;
    timeout();
    expect(next.close).not.toHaveBeenCalled();
    expect(context.loopbackServer).toBe(next);
  });

  it.each(["auto", "manual"])("tarayıcı kapanmayı engellerse kısayol sunar (%s)", async (mode) => {
    const { handler } = loadLoopbackFlow("https://example.supabase.co/auth/v1/authorize");
    const response = mockResponse();
    handler({ url: "/oauth-callback", headers: { host: "127.0.0.1:4321" } }, response);
    const script = response.body.split("<script>")[1].split("</script>")[0];
    const fields: Record<string, any> = {};
    const getElementById = (id: string) =>
      (fields[id] ??= {
        classList: { remove: vi.fn(), add: vi.fn() },
        addEventListener: vi.fn(),
      });
    const close = vi.fn();
    const schedule = vi.fn();
    const replaceState = vi.fn();
    runInNewContext(script, {
      navigator: { language: "tr-TR", platform: "Win32" },
      document: { documentElement: {}, getElementById },
      history: { replaceState },
      location: {
        pathname: "/oauth-callback",
        search: "?nx_state=s",
        hash: "#access_token=test&sb=",
      },
      URLSearchParams,
      window: { close },
      fetch: async () => ({ json: async () => ({ delivered: true }) }),
      setTimeout: schedule,
      clearTimeout: vi.fn(),
    });
    await vi.waitFor(() => expect(schedule).toHaveBeenCalledOnce());
    expect(replaceState).toHaveBeenCalledWith(null, "", "/oauth-callback");
    expect(fields["oauth-title"].textContent).toBe("NEXUS’a dön");
    const button = fields["oauth-close"];
    if (mode === "auto") schedule.mock.calls[0][0]();
    else button.addEventListener.mock.calls[0][1]();
    expect(close).toHaveBeenCalledOnce();
    expect(fields["oauth-hint"].textContent).toContain("Ctrl + W");
    expect(button.classList.add).toHaveBeenCalledWith("hidden");
  });

  it("loopback ve popup wiring state zorunlu, origin kısıtlı ve wildcardsızdır", () => {
    const { source } = loadOAuthFunctions();
    expect(source).toContain("pendingOAuthState");
    expect(source).toContain("nx_state");
    expect(source).toContain("oauthLoopbackRedirect(port, pendingOAuthState)");
    expect(source).not.toContain('"Access-Control-Allow-Origin": "*"');
    expect(source).toContain('ipcMain.on("oauth:popup-hash"');
    expect(source).toMatch(/function handleDeepLinkUrl[\s\S]*?deliverOAuth/);
    expect(source).toMatch(/function leaveApp[\s\S]*?deliverOAuth/);
    expect(source).toMatch(/app\.on\("second-instance"[\s\S]*?handleDeepLinkUrl/);
    expect(source).toMatch(/req\.headers\.origin/);
    expect(source).toMatch(/req\.headers\.host/);
  });
});
