import { afterEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * cloud-sync.js bir tarayıcı IIFE'sidir (telefonda WebView'de koşar). Testlerde
 * sahte bir window + fetch vererek yüklenir; böylece Supabase hesabı ve cihaz
 * senkronu mantığı, gerçek bir proje anahtarı olmadan doğrulanabilir.
 */

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const CLOUD_SYNC = readFileSync(join(REPO_ROOT, "src", "app", "cloud-sync.js"), "utf8");

type Call = { url: string; method: string; headers: Record<string, string>; body: unknown };

function makeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? (map.get(k) as string) : null),
    setItem: (k: string, v: string) => void map.set(k, String(v)),
    removeItem: (k: string) => void map.delete(k),
    // Gerçek localStorage gibi indekslenebilir: hesap durumu senkronu anahtarları tarar.
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    _map: map,
  };
}

function load(options: {
  config?: { url: string; anonKey: string } | null;
  responders?: Array<(call: Call) => unknown>;
  /** Aktif kullanıcı (auth.js'in nexusCurrentUser'ı); verilmezse "guest" öneki kullanılır. */
  user?: string;
  /** Sahte sunucu: verilirse sırayla değil bu işlev her isteği yanıtlar. */
  handler?: (call: Call) => unknown;
  /** Sahte WebSocket üreteci (Realtime testleri için). */
  WebSocket?: unknown;
  /** Capacitor ortamı: mobil uygulama gibi davranır. */
  native?: boolean;
  /** Capacitor.getPlatform değeri (push token tablo seçimi için). */
  platform?: string;
  /** Capacitor eklentileri (Browser, App...). */
  plugins?: Record<string, unknown>;
  /** Legacy sync fixture'ında signIn sonrası kesin no-MFA sonucu simüle eder; MFA testleri false geçer. */
  assure?: boolean;
  /** Deterministic deferred-response tests; called after the request has been recorded. */
  fetchOverride?: (call: Call) => Promise<{
    ok: boolean;
    status: number;
    text: () => Promise<string>;
  }>;
  /** Install a small window event target for cross-tab storage-event tests. */
  windowEvents?: boolean;
  nativeVault?: unknown;
}) {
  const calls: Call[] = [];
  const storage = makeStorage();
  const windowListeners: Record<string, Array<(event: unknown) => void>> = {};
  if (options.user) storage.setItem("nexusCurrentUser", options.user);
  const win: Record<string, unknown> = { localStorage: storage };
  if (options.nativeVault) {
    win.nexusDesktop = { secretCrypt: options.nativeVault };
    guard(win, storage);
  }
  if (options.windowEvents) {
    win.addEventListener = (type: string, listener: (event: unknown) => void) => {
      (windowListeners[type] || (windowListeners[type] = [])).push(listener);
    };
  }
  if (options.WebSocket) win.WebSocket = options.WebSocket;
  if (options.native) {
    win.Capacitor = {
      isNativePlatform: () => true,
      getPlatform: () => options.platform || "android",
      Plugins: options.plugins || {},
    };
  } else if (options.plugins) {
    win.Capacitor = { Plugins: options.plugins };
  }
  // auth.js ile aynı davranış: anahtarlar aktif kullanıcının önekiyle saklanır.
  const owner = () => storage.getItem("nexusCurrentUser") || "guest";
  win.nexusGetItem = (key: string) =>
    key === "nexusCurrentUser" ? storage.getItem(key) : storage.getItem(`${owner()}_${key}`);
  win.nexusSetItem = (key: string, value: string) => {
    const full = key === "nexusCurrentUser" ? key : `${owner()}_${key}`;
    if (value === "") storage.removeItem(full);
    else storage.setItem(full, value);
  };
  if (options.config) win.NEXUS_CLOUD = options.config;

  const fetchStub = (input: unknown, init?: Record<string, unknown>) => {
    const call: Call = {
      url: String(input),
      method: String((init && init.method) || "GET"),
      headers: Object.assign({}, (init && init.headers) || {}),
      body: (init && init.body) ?? null,
    };
    calls.push(call);
    if (options.fetchOverride) return options.fetchOverride(call);
    const responder = options.handler
      ? () => options.handler!(call)
      : (options.responders || []).shift();
    const payload = responder ? responder(call) : {};
    const result = payload as { status?: number; body?: unknown };
    const status = result.status ?? 200;
    const text = status === 204 ? "" : JSON.stringify(result.body ?? result ?? {});
    return Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      text: () => Promise.resolve(text),
    });
  };

  (globalThis as Record<string, unknown>).localStorage = storage;
  new Function("window", "fetch", CLOUD_SYNC)(win, fetchStub);
  const cloud = (win as { nexusCloud: any }).nexusCloud;
  if (options.assure !== false) {
    const signIn = cloud.signIn.bind(cloud);
    cloud.signIn = async (email: string, password: string) => {
      const session = await signIn(email, password);
      if (session && session.accessToken) {
        // Yalnız legacy sync fixture'ı: dedicated MFA testleri assure:false ile gerçek akışı kullanır.
        storage.setItem("nexusMfaAssuredToken", session.accessToken);
        storage.removeItem("nexusMfaPending");
        storage.removeItem("nexusMfaEnrolled");
      }
      return session;
    };
  }
  return {
    cloud,
    calls,
    storage,
    win,
    emitWindow: (type: string, event: unknown) =>
      (windowListeners[type] || []).forEach((listener) => listener(event)),
  };
}

afterEach(() => {
  delete (globalThis as Record<string, unknown>).localStorage;
});

const CONFIG = { url: "https://example.supabase.co", anonKey: "anon-key-123" };

function oauthJwt(sub: string, claims: Record<string, unknown> = {}) {
  const payload = Buffer.from(JSON.stringify({ sub, ...claims }), "utf8").toString("base64url");
  return `header.${payload}.signature`;
}

function seedOAuthState(storage: ReturnType<typeof makeStorage>, state = "state-1") {
  storage.setItem("nexusOAuthState", JSON.stringify({ value: state, at: Date.now() }));
}

function oauthHash(token: string, state?: string, type = "") {
  const params = new URLSearchParams({
    access_token: token,
    refresh_token: "ref-oauth",
    expires_in: "3600",
  });
  if (type) params.set("type", type);
  if (state) params.set("nx_state", state);
  return `#${params.toString()}`;
}

describe("bulut yapılandırması yokken yerel mod", () => {
  it("devre dışıysa hiçbir ağ çağrısı yapmaz ve patlamaz", async () => {
    const { cloud, calls } = load({ config: null });
    expect(cloud.enabled()).toBe(false);
    const result = await cloud.syncNow();
    expect(calls).toEqual([]);
    expect(result.count).toBe(0);
  });
});

describe("bulut eşitleme aralığı", () => {
  it("aralık sabit 45 sn'dir ve kullanıcı ayarından okunmaz", () => {
    expect(CLOUD_SYNC).toMatch(/var SYNC_INTERVAL_MS = 45000;/);
    expect(CLOUD_SYNC).not.toMatch(/nexusSyncInterval/);
  });

  it("düzenli eşitleme gizli sayfada ağ yoklaması yapmaz", () => {
    expect(CLOUD_SYNC).toMatch(/if \(!document\.hidden\) run\(false\);/);
    expect(CLOUD_SYNC).not.toMatch(/setInterval\(run,/);
  });
});

describe("cihaz kayıtlarının tutarlılığı", () => {
  it("eski kayıtlara kararlı id kazandırır, ikinci çağrı değişmez", () => {
    const { cloud } = load({ config: CONFIG });
    const legacy = [{ name: "Salon Ampulü", room: "Salon" }, { name: "Kapı Sensörü" }];
    const first = cloud.ensureDeviceIds(legacy);
    expect(first.changed).toBe(true);
    expect(first.devices.map((d: { id: string }) => d.id)).toEqual([
      "salon-ampulu-0",
      "kapi-sensoru-1",
    ]);
    const second = cloud.ensureDeviceIds(first.devices);
    expect(second.changed).toBe(false);
    expect(second.devices).toEqual(first.devices);
  });

  it("birleştirmede daha yeni olan kazanır, uzaktaki tek kayıtlar korunur", () => {
    const { cloud } = load({ config: CONFIG });
    const local = [
      { id: "a", name: "Yerel ad", updatedAt: "2026-09-20T10:00:00.000Z" },
      { id: "b", name: "Sadece bende", updatedAt: "2026-09-21T10:00:00.000Z" },
    ];
    const remote = [
      { id: "a", name: "Buluttan gelen", updatedAt: "2026-09-22T10:00:00.000Z" },
      { id: "c", name: "Başka telefon", updatedAt: "2026-09-22T10:00:00.000Z" },
    ];
    const merged = cloud.mergeDevices(local, remote);
    expect(merged.map((d: { id: string }) => d.id).sort()).toEqual(["a", "b", "c"]);
    expect(merged.find((d: { id: string }) => d.id === "a").name).toBe("Buluttan gelen");
  });

  it("uzaktaki kayıt kazansa da yerel alanlar (mac, endpointId) korunur; yalnız zaman damgası farkı değişiklik sayılmaz", () => {
    const { cloud } = load({ config: CONFIG });
    const local = [
      {
        id: "w",
        name: "PC",
        host: "http://192.168.1.18",
        mac: "AA:BB:CC:DD:EE:FF",
        endpointId: 1,
        updatedAt: "2026-09-20T10:00:00.000Z",
      },
    ];
    const remote = [
      { id: "w", name: "PC", host: "http://192.168.1.18", updatedAt: "2026-09-22T10:00:00.000Z" },
    ];
    const merged = cloud.mergeDevices(local, remote);
    expect(merged[0].mac).toBe("AA:BB:CC:DD:EE:FF");
    expect(merged[0].endpointId).toBe(1);
    expect(merged[0].updatedAt).toBe("2026-09-22T10:00:00.000Z");
    const sig = cloud._internal.deviceSignature;
    expect(sig(merged)).toBe(sig(local));
    expect(sig([{ id: "w", name: "Başka" }])).not.toBe(sig(local));
  });

  it("kendi değişikliğimizin buluttan dönen yankısı kaydı değiştirmez ve yerel alanları silmez (sayfa yenilenmez)", () => {
    const { cloud, win } = load({ config: CONFIG, user: "u1" });
    const local = [
      {
        id: "d1",
        name: "Prizim",
        protocol: "shelly",
        host: "http://192.168.1.9",
        mac: "AA:BB:CC:DD:EE:FF",
        endpointId: 1,
      },
    ];
    (win.nexusSetItem as (k: string, v: string) => void)(
      "nexusPairedDevices",
      JSON.stringify(local),
    );
    const row = cloud._internal.toRows("u1", local)[0];
    expect(cloud._internal.applyRemoteDevice(row, false)).toBe(false);
    const stored = JSON.parse((win.nexusGetItem as (k: string) => string)("nexusPairedDevices"));
    expect(stored[0].mac).toBe("AA:BB:CC:DD:EE:FF");
    expect(stored[0].endpointId).toBe(1);
    // gerçek bir uzak değişiklik hâlâ uygulanır ve yerel alanlar korunur
    const changed = { ...row, name: "Mutfak Prizi" };
    expect(cloud._internal.applyRemoteDevice(changed, false)).toBe(true);
    const after = JSON.parse((win.nexusGetItem as (k: string) => string)("nexusPairedDevices"));
    expect(after[0].name).toBe("Mutfak Prizi");
    expect(after[0].mac).toBe("AA:BB:CC:DD:EE:FF");
  });

  it("satır dönüşümü protokol/işlev/adresi korur ve geri okunabilir", () => {
    const { cloud } = load({ config: CONFIG });
    const devices = [
      {
        id: "d1",
        name: "Shelly Plug S",
        room: "Mutfak",
        protocol: "shelly",
        caps: ["switch", "energy"],
        img: "generic-smart-plug.png",
        host: "http://192.168.1.24",
        state: { switch: true },
      },
    ];
    const rows = cloud._internal.toRows("user-9", devices);
    expect(rows[0].user_id).toBe("user-9");
    expect(rows[0].caps).toEqual(["switch", "energy"]);
    const back = cloud._internal.fromRows(rows);
    expect(back[0].protocol).toBe("shelly");
    expect(back[0].host).toBe("http://192.168.1.24");
    expect(back[0].state).toEqual({ switch: true });
  });
});

describe("Supabase kimlik doğrulama akışı", () => {
  it("giriş: parola grant'ı doğru uca gider, oturum saklanır", async () => {
    const { cloud, calls, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      responders: [
        () => ({
          access_token: "tok-1",
          refresh_token: "ref-1",
          expires_in: 3600,
          user: { id: "u1", email: "a@b.co" },
        }),
      ],
    });
    const session = await cloud.signIn("a@b.co", "parola");
    expect(calls[0].url).toBe("https://example.supabase.co/auth/v1/token?grant_type=password");
    expect(calls[0].method).toBe("POST");
    expect(JSON.parse(String(calls[0].body))).toEqual({ email: "a@b.co", password: "parola" });
    expect(calls[0].headers.apikey).toBe("anon-key-123");
    expect(session.userId).toBe("u1");
    expect(JSON.parse(storage.getItem("a@b.co_nexusCloudSession") || "{}").accessToken).toBe(
      "tok-1",
    );
  });

  it("doğrulanmış TOTP, parola oturumunu ikinci adıma bırakır ve kod aal2 belirteciyle değişir", async () => {
    const aal2 = `hdr.${Buffer.from(JSON.stringify({ aal: "aal2" })).toString("base64url")}.sig`;
    const { cloud, calls, storage } = load({
      config: CONFIG,
      assure: false,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        // Faktör listesi GoTrue'da kullanıcı kaydında gelir (GET /auth/v1/factors diye bir uç yoktur)
        if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) {
          return {
            body: {
              id: "u1",
              email: "a@b.co",
              factors: [{ id: "fac-1", factor_type: "totp", status: "verified" }],
            },
          };
        }
        if (call.method === "POST" && call.url.endsWith("/auth/v1/factors")) {
          return { body: { id: "fac-new", totp: { qr_code: "<svg></svg>", secret: "SECRET" } } };
        }
        if (call.url.endsWith("/challenge")) return { body: { id: "ch-1" } };
        if (call.url.endsWith("/verify")) {
          return {
            body: {
              access_token: aal2,
              refresh_token: "ref-2",
              expires_in: 3600,
              user: { id: "u1", email: "a@b.co" },
            },
          };
        }
        return { body: [] };
      },
    });
    await cloud.signIn("a@b.co", "parola");
    await expect(cloud.needsSecondFactor()).resolves.toBe(true);
    // GoTrue'da GET /auth/v1/factors yok (405): faktörler kullanıcı kaydından okunmalı, yoksa yeni cihazda
    // ikinci adım hiç sorulmaz ve aal1 oturum uygulamaya alınırdı.
    expect(calls.some((c) => c.method === "GET" && c.url.endsWith("/auth/v1/factors"))).toBe(false);
    expect(calls.some((c) => c.method === "GET" && c.url.endsWith("/auth/v1/user"))).toBe(true);
    expect(storage.getItem("nexusMfaPending")).toBe("1");
    expect(storage.getItem("nexusMfaEnrolled")).toBe("1");
    // Pending AAL1 yeni faktör kaydedemez: çalınmış parolayla saldırgan kendi
    // TOTP'ini ekleyip verify ederek AAL2'ye yükseltemez. Mevcut faktörün kodu ise çalışır.
    await expect(cloud.enrollTotp()).rejects.toMatchObject({ code: "mfa_required" });
    expect(
      calls.some((call) => call.method === "POST" && call.url.endsWith("/auth/v1/factors")),
    ).toBe(false);
    const session = await cloud.verifyTotp("123456", "fac-1");
    expect(session.accessToken).toBe(aal2);
    expect(storage.getItem("nexusSessionAal")).toBe("aal2");
    expect(storage.getItem("nexusMfaPending")).toBeNull();
    const verifyCall = calls.find((call) => call.url.endsWith("/verify"));
    expect(JSON.parse(String(verifyCall?.body))).toEqual({ challenge_id: "ch-1", code: "123456" });
    await expect(cloud.needsSecondFactor()).resolves.toBe(false);
  });

  it("AAL1 faktör sorgusu hata verdiğinde pending kalır ve MFA varsayılmaz", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      assure: false,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) {
          return { status: 500, body: { message: "factor lookup failed" } };
        }
        return { body: {} };
      },
    });
    await cloud.signIn("a@b.co", "parola");

    await expect(cloud.needsSecondFactor()).rejects.toThrow("factor lookup failed");
    expect(storage.getItem("nexusMfaPending")).toBe("1");
    expect(storage.getItem("nexusMfaEnrolled")).toBeNull();
    expect(storage.getItem("nexusSessionAal")).toBe("aal1");
  });

  it("başarılı boş faktör yanıtı unknown pending durumunu temizler", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      assure: false,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) {
          return { body: { id: "u1", factors: [] } };
        }
        return { body: {} };
      },
    });
    await cloud.signIn("a@b.co", "parola");
    storage.setItem("nexusMfaPending", "1");

    await expect(cloud.needsSecondFactor()).resolves.toBe(false);
    expect(storage.getItem("nexusMfaPending")).toBeNull();
    expect(storage.getItem("nexusMfaEnrolled")).toBeNull();
  });

  it("kimlikli GoTrue kullanıcı gövdesinde factors alanı yoksa no-MFA akışı sürer", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      assure: false,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) {
          return { body: { id: "u1", email: "a@b.co" } };
        }
        return { body: [] };
      },
    });
    await cloud.signIn("a@b.co", "parola");

    await expect(cloud.needsSecondFactor()).resolves.toBe(false);
    expect(storage.getItem("nexusMfaPending")).toBeNull();
    expect(storage.getItem("nexusMfaEnrolled")).toBeNull();
  });

  it("HTTP 200 içindeki tanınmayan faktör gövdesi no-MFA sayılmaz", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      assure: false,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) return { body: {} };
        return { body: [] };
      },
    });
    await cloud.signIn("a@b.co", "parola");

    await expect(cloud.needsSecondFactor()).rejects.toMatchObject({
      code: "mfa_factor_response",
    });
    expect(storage.getItem("nexusMfaPending")).toBe("1");
  });

  it("verified phone faktörü desteklenmeyen MFA olarak fail-closed kalır", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      assure: false,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) {
          return {
            body: {
              id: "u1",
              factors: [{ id: "phone-1", factor_type: "phone", status: "verified" }],
            },
          };
        }
        return { body: [] };
      },
    });
    await cloud.signIn("a@b.co", "parola");

    await expect(cloud.needsSecondFactor()).rejects.toMatchObject({
      code: "mfa_unsupported",
    });
    expect(storage.getItem("nexusMfaPending")).toBe("1");
    expect(storage.getItem("nexusMfaEnrolled")).toBeNull();
  });

  it("pending yazılamazsa AAL1 local oturumu revoke edilir ve faktör ağı çağrılmaz", async () => {
    const { cloud, calls, storage } = load({
      config: CONFIG,
      assure: false,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        return { body: { factors: [] } };
      },
    });
    await cloud.signIn("a@b.co", "parola");
    const setItem = storage.setItem;
    storage.setItem = (key: string, value: unknown) => {
      if (key === "nexusMfaPending") throw new Error("quota");
      setItem(key, String(value));
    };
    calls.length = 0;

    await expect(cloud.needsSecondFactor()).rejects.toMatchObject({ code: "mfa_storage" });
    expect(storage.getItem("nexusCurrentUser")).toBeNull();
    expect(storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
    expect(calls.some((call) => call.url.endsWith("/auth/v1/user"))).toBe(false);
    await expect(cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });
    expect(calls).toHaveLength(0);
  });

  it("signOut önceki storage hatasına rağmen MFA marker temizliğini atlamaz", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        return { body: {} };
      },
    });
    await cloud.signIn("a@b.co", "parola");
    storage.setItem("nexusMfaPending", "1");
    storage.setItem("nexusMfaEnrolled", "1");
    const removeItem = storage.removeItem;
    let failOnce = true;
    storage.removeItem = (key: string) => {
      if (failOnce && key === "a@b.co_nexusCloudSession") {
        failOnce = false;
        throw new Error("storage failure");
      }
      removeItem(key);
    };

    await cloud.signOut();
    expect(storage.getItem("nexusMfaPending")).toBeNull();
    expect(storage.getItem("nexusSessionAal")).toBeNull();
  });

  it("pending merkezi REST ve syncAll barrier'ını kaçırmaz", async () => {
    const { cloud, calls, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        return { body: [] };
      },
    });
    await cloud.signIn("a@b.co", "parola");
    calls.length = 0;
    storage.setItem("nexusMfaPending", "1");

    await expect(cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });
    await expect(cloud.rest("/rest/v1/nexus_user_state?select=key")).rejects.toMatchObject({
      code: "mfa_required",
    });
    expect(calls).toHaveLength(0);
  });

  it("MFA marker okuma hatası sync barrier'ı fail-open yapmaz", async () => {
    const { cloud, calls, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        return { body: [] };
      },
    });
    await cloud.signIn("a@b.co", "parola");
    calls.length = 0;
    storage.getItem = () => {
      throw new Error("storage denied");
    };

    await expect(cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });
    expect(calls).toHaveLength(0);
  });

  it("sync başlamışken pending oluşursa sonraki device write ağı görmez", async () => {
    let storage!: ReturnType<typeof makeStorage>;
    const loaded = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (call.method === "GET" && call.url.includes("nexus_devices")) {
          storage.setItem("nexusMfaPending", "1");
          return { body: [] };
        }
        return { body: [] };
      },
    });
    storage = loaded.storage;
    await loaded.cloud.signIn("a@b.co", "parola");
    (loaded.win.nexusSetItem as (key: string, value: string) => void)(
      "nexusPairedDevices",
      JSON.stringify([{ id: "lamp-1", name: "Lamba", host: "192.168.1.9" }]),
    );
    loaded.calls.length = 0;

    await expect(loaded.cloud.syncNow()).rejects.toMatchObject({ code: "mfa_required" });
    expect(loaded.calls).toHaveLength(1);
    expect(loaded.calls[0].method).toBe("GET");
  });

  describe("MFA oturum yaşam döngüsü bypass regresyonları", () => {
    const passwordPayload = {
      access_token: "tok-1",
      refresh_token: "ref-1",
      expires_in: 3600,
      user: { id: "u1", email: "a@b.co" },
    };

    function http(body: unknown, status = 200) {
      return {
        ok: status >= 200 && status < 300,
        status,
        text: () => Promise.resolve(JSON.stringify(body)),
      };
    }

    function deferred() {
      let resolve!: () => void;
      const promise = new Promise<void>((r) => {
        resolve = r;
      });
      return { promise, resolve };
    }

    function storeSession(
      env: ReturnType<typeof load>,
      email: string,
      userId: string,
      token: string,
    ) {
      const session = {
        accessToken: token,
        refreshToken: `ref-${token}`,
        expiresAt: Date.now() + 3600000,
        userId,
        email,
      };
      env.storage.setItem(`${email}_nexusCloudSession`, JSON.stringify(session));
      env.storage.setItem("nexusCloudSessionOwner", email.toLowerCase());
      env.storage.setItem("nexusCurrentUser", email);
      env.storage.setItem("nexusMfaAssuredToken", token); // diğer sekmedeki giriş de MFA'yı tamamladı
      return session;
    }

    it("malformed, wrong-user and identity-less factor bodies never become no-MFA", async () => {
      const bodies: unknown[] = [
        { id: "u1", factors: {} },
        { id: "u1", phone: "", factors: null },
        { id: "u1", phone: {} },
        { id: "u2", factors: [] },
        { factors: [] },
        [],
      ];
      for (const body of bodies) {
        const env = load({
          config: CONFIG,
          assure: false,
          user: "a@b.co",
          handler: (call) =>
            call.url.includes("grant_type=password") ? passwordPayload : { body },
        });
        await env.cloud.signIn("a@b.co", "parola");
        await expect(env.cloud.needsSecondFactor()).rejects.toMatchObject({
          code: "mfa_factor_response",
        });
        expect(env.storage.getItem("nexusMfaPending")).toBe("1");
        expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
      }
    });

    it("initial session-write failure revokes local state and keeps the runtime barrier", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        handler: () => passwordPayload,
      });
      const setItem = env.storage.setItem;
      env.storage.setItem = (key: string, value: string) => {
        if (key === "a@b.co_nexusCloudSession") throw new Error("quota");
        setItem(key, value);
      };

      await expect(env.cloud.signIn("a@b.co", "parola")).rejects.toMatchObject({
        code: "mfa_storage",
      });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
      await expect(env.cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.calls.some((call) => call.url.includes("/rest/v1/"))).toBe(false);
    });

    it("deferred refresh cannot restore a session after signOut", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() =>
              http({
                access_token: "tok-2",
                refresh_token: "ref-2",
                expires_in: 3600,
                user: { id: "u1", email: "a@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      const settled = expect(pending).resolves.toBeNull();
      await refreshStarted.promise;
      await env.cloud.signOut();
      releaseRefresh.resolve();
      await settled;

      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBeNull();
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
      expect([...env.storage._map.values()].join(" ")).not.toContain("tok-2");
    });

    it("cross-tab session event invalidates a deferred refresh generation", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        windowEvents: true,
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() =>
              http({
                access_token: "tok-2",
                refresh_token: "ref-2",
                expires_in: 3600,
                user: { id: "u1", email: "a@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      const settled = expect(pending).resolves.toBeNull();
      await refreshStarted.promise;
      env.emitWindow("storage", { key: "a@b.co_nexusCloudSession", newValue: null });
      releaseRefresh.resolve();
      await settled;

      const stored = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      expect(stored.accessToken).toBe("tok-1");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
      await expect(env.cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });
    });

    it("pending while a device response body is read prevents local writes and later POSTs", async () => {
      const reading = deferred();
      const releaseBody = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.method === "GET" && call.url.includes("nexus_devices")) {
            return Promise.resolve({
              ok: true,
              status: 200,
              text: () => {
                reading.resolve();
                return releaseBody.promise.then(() => JSON.stringify([]));
              },
            });
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      (env.win.nexusSetItem as (key: string, value: string) => void)(
        "nexusPairedDevices",
        JSON.stringify([{ id: "lamp-1", name: "Lamba", host: "192.168.1.9" }]),
      );
      const before = env.storage.getItem("a@b.co_nexusPairedDevices");
      env.calls.length = 0;

      const pending = env.cloud.syncNow();
      const settled = expect(pending).rejects.toMatchObject({ code: "mfa_required" });
      await reading.promise;
      env.storage.setItem("nexusMfaPending", "1");
      releaseBody.resolve();
      await settled;

      expect(env.storage.getItem("a@b.co_nexusPairedDevices")).toBe(before);
      expect(env.calls).toHaveLength(1);
      expect(env.calls[0].method).toBe("GET");
    });

    it("pending at the final entitlement response rejects syncAll before family continuation", async () => {
      const reading = deferred();
      const releaseBody = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.url.includes("nexus_entitlements")) {
            return Promise.resolve({
              ok: true,
              status: 200,
              text: () => {
                reading.resolve();
                return releaseBody.promise.then(() => JSON.stringify([]));
              },
            });
          }
          if (call.method === "GET" && call.url.includes("nexus_devices")) {
            return Promise.resolve(http([]));
          }
          if (call.method === "GET" && call.url.includes("nexus_user_state")) {
            return Promise.resolve(http([]));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.calls.length = 0;

      const pending = env.cloud.syncAll();
      const settled = expect(pending).rejects.toMatchObject({ code: "mfa_required" });
      await reading.promise;
      const beforePending = env.calls.length;
      env.storage.setItem("nexusMfaPending", "1");
      releaseBody.resolve();
      await settled;

      expect(env.calls).toHaveLength(beforePending);
      expect(env.calls.some((call) => call.url.includes("nexus_family_status"))).toBe(false);
    });

    it("pending blocks password writes and factor deletion but not factor discovery", async () => {
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        handler: (call) => {
          if (call.url.includes("grant_type=password")) return passwordPayload;
          if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) {
            return {
              body: {
                id: "u1",
                factors: [{ id: "fac-1", factor_type: "totp", status: "verified" }],
              },
            };
          }
          return { body: {} };
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("nexusMfaPending", "1");
      env.calls.length = 0;

      await expect(env.cloud.setPasswordWithSession("yeni-sifre-1")).rejects.toMatchObject({
        code: "mfa_required",
      });
      await expect(env.cloud.unenrollTotp("fac-1")).rejects.toMatchObject({
        code: "mfa_required",
      });

      expect(
        env.calls.some((call) => call.method === "GET" && call.url.endsWith("/auth/v1/user")),
      ).toBe(true);
      expect(env.calls.some((call) => call.method === "PUT" || call.method === "DELETE")).toBe(
        false,
      );
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("signOut invalidates an in-flight REST response and its subsequent upserts", async () => {
      const reading = deferred();
      const releaseBody = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.method === "GET" && call.url.includes("nexus_user_state")) {
            return Promise.resolve({
              ok: true,
              status: 200,
              text: () => {
                reading.resolve();
                return releaseBody.promise.then(() =>
                  JSON.stringify([
                    {
                      key: "nexusTheme",
                      value: "dark",
                      updated_at: "2026-12-28T00:00:00.000Z",
                    },
                  ]),
                );
              },
            });
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.calls.length = 0;

      const pending = env.cloud.syncState();
      const settled = expect(pending).rejects.toMatchObject({ code: "mfa_required" });
      await reading.promise;
      await env.cloud.signOut();
      releaseBody.resolve();
      await settled;

      expect(env.storage.getItem("a@b.co_nexusTheme")).toBeNull();
      expect(
        env.calls.some((call) => call.method === "POST" && call.url.includes("nexus_user_state")),
      ).toBe(false);
    });

    it("signOut invalidates no-REST continuation and expected-session navigation", async () => {
      const env = load({ config: null, user: "a@b.co" });
      const initial = {
        accessToken: "tok-1",
        refreshToken: "ref-1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "a@b.co",
      };
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(initial));
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-1");

      const pending = env.cloud.syncAll();
      const settled = expect(pending).rejects.toMatchObject({ code: "mfa_required" });
      await env.cloud.signOut();
      await settled;

      let navigationError: unknown;
      try {
        env.cloud.assertMfaClear(initial);
      } catch (error) {
        navigationError = error;
      }
      expect(navigationError).toMatchObject({ code: "mfa_required" });

      // Aynı user id'nin meşru refresh'i continuation'ı geçersiz saymaz.
      const refreshed = { ...initial, accessToken: "tok-2", refreshToken: "ref-2" };
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(refreshed));
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-2");
      expect(() => env.cloud.assertMfaClear(initial)).not.toThrow();

      const otherUser = { ...refreshed, accessToken: "tok-3", userId: "u2" };
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(otherUser));
      env.storage.setItem("nexusMfaAssuredToken", "tok-3");
      let accountError: unknown;
      try {
        env.cloud.assertMfaClear(initial);
      } catch (error) {
        accountError = error;
      }
      expect(accountError).toMatchObject({ code: "mfa_required" });
    });

    it("cloud signOut clears the active user but local-only signOut preserves it", async () => {
      const cloudEnv = load({
        config: CONFIG,
        user: "a@b.co",
        handler: () => passwordPayload,
      });
      await cloudEnv.cloud.signIn("a@b.co", "parola");
      await cloudEnv.cloud.signOut();
      expect(cloudEnv.storage.getItem("nexusCurrentUser")).toBeNull();

      const localEnv = load({ config: null, user: "local@b.co" });
      localEnv.storage.setItem("local@b.co_nexusTheme", "dark");
      await localEnv.cloud.signOut();
      expect(localEnv.storage.getItem("nexusCurrentUser")).toBe("local@b.co");
      expect(localEnv.storage.getItem("local@b.co_nexusTheme")).toBe("dark");
    });

    it("refresh revocation clears the active cloud user instead of converting to local mode", async () => {
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.url.includes("grant_type=refresh_token")) {
            return Promise.resolve(http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      await expect(env.cloud.session()).resolves.toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
    });

    it("refresh revocation never clears a different active local user", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      await refreshStarted.promise;
      env.storage.setItem("nexusCurrentUser", "local@b.co");
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBe("local@b.co");
    });

    it("stale refresh revocation preserves a different user's response-first session and markers", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      await refreshStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b"); // storage event henüz işlenmedi
      env.storage.setItem("b@b.co_nexusTheme", "light");
      env.storage.setItem("nexus_pw_b@b.co", "v2:salt:hash-b");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();

      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("b@b.co_nexusTheme")).toBe("light");
      expect(env.storage.getItem("nexus_pw_b@b.co")).toBe("v2:salt:hash-b");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
    });

    it("stale refresh revocation never follows a different user's pointer during mid-sign-in", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      await refreshStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      env.storage.setItem("nexusCurrentUser", "a@b.co"); // pointer B, active user henüz A
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();

      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
    });

    it("stale refresh revocation preserves a newer same-user rotated session", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      await refreshStarted.promise;
      storeSession(env, "a@b.co", "u1", "tok-2"); // aynı userId, yeni token rotation
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull(); // eski continuation fail-closed kalır

      expect(JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-2",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-2");
    });

    it("skipped revocation invalidates an assured sibling refresh before it can overwrite the new user", async () => {
      const firstStarted = deferred();
      const secondStarted = deferred();
      const firstRelease = deferred();
      const secondRelease = deferred();
      let refreshIndex = 0;
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("grant_type=refresh_token")) {
            const index = refreshIndex++;
            if (index === 0) {
              firstStarted.resolve();
              return firstRelease.promise.then(() => http({ message: "expired" }, 401));
            }
            secondStarted.resolve();
            return secondRelease.promise.then(() =>
              http({
                access_token: "tok-a2",
                refresh_token: "ref-a2",
                expires_in: 3600,
                user: { id: "u1", email: "a@b.co" },
              }),
            );
          }
          if (call.url.endsWith("/auth/v1/user"))
            return Promise.resolve(http({ id: "u1", factors: [] }));
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));
      env.calls.length = 0;

      const first = env.cloud.session();
      await firstStarted.promise;
      const second = env.cloud.session(); // aynı generation'da assured sibling refresh
      await secondStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      firstRelease.resolve();
      await expect(first).resolves.toBeNull();
      secondRelease.resolve();
      await expect(second).resolves.toBeNull(); // session() hatayı null'a çevirir; write engellenmeli

      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-1",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      expect(env.calls.some((call) => call.url.endsWith("/auth/v1/user"))).toBe(false);
    });

    it("ownerless pointer fallback clears a same-owner active user that appears during refresh", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-1");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));
      env.storage.removeItem("nexusCurrentUser");

      const pending = env.cloud.session();
      await refreshStarted.promise;
      env.storage.setItem("nexusCurrentUser", "a@b.co");
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();

      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
    });

    it("refresh-token-only rotation is enough to preserve the newer stored session", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola"); // tok-1 / ref-1
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      await refreshStarted.promise;
      storeSession(env, "a@b.co", "u1", "tok-1"); // aynı access token, ref-tok-1 farklı refresh token
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();

      const stored = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      expect(stored.accessToken).toBe("tok-1");
      expect(stored.refreshToken).toBe("ref-tok-1");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
    });

    it("refresh revocation write failure keeps the runtime fail-closed", async () => {
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("grant_type=refresh_token")) {
            return Promise.resolve(http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));
      const removeItem = env.storage.removeItem;
      env.storage.removeItem = (key: string) => {
        if (key === "a@b.co_nexusCloudSession") throw new Error("storage denied");
        removeItem(key);
      };

      await expect(env.cloud.session()).resolves.toBeNull();
      await expect(env.cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });
    });

    it("stale factor response cannot revoke or overwrite a response-first new user", async () => {
      const factorStarted = deferred();
      const releaseFactors = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.endsWith("/auth/v1/user")) {
            factorStarted.resolve();
            return releaseFactors.promise.then(() => http({ id: "u1", factors: [] }));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const pending = env.cloud.needsSecondFactor();
      const settled = expect(pending).rejects.toMatchObject({ code: "mfa_required" });
      await factorStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      releaseFactors.resolve();
      await settled;

      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("different-user refresh response cannot revoke the response-first live user", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() =>
              http({
                access_token: "tok-b2",
                refresh_token: "ref-b2",
                expires_in: 3600,
                user: { id: "u2", email: "b@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      await refreshStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();

      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
    });

    it("stale TOTP success cannot roll back a newer same-user session", async () => {
      const verifyStarted = deferred();
      const releaseVerify = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("/challenge")) return Promise.resolve(http({ id: "ch-1" }));
          if (call.url.includes("/verify")) {
            verifyStarted.resolve();
            return releaseVerify.promise.then(() =>
              http({
                access_token: "tok-aal2",
                refresh_token: "ref-aal2",
                expires_in: 3600,
                user: { id: "u1", email: "a@b.co" },
              }),
            );
          }
          if (call.url.endsWith("/auth/v1/user"))
            return Promise.resolve(http({ id: "u1", factors: [] }));
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const pending = env.cloud.verifyTotp("123456", "fac-1");
      const settled = expect(pending).rejects.toMatchObject({ code: "mfa_required" });
      await verifyStarted.promise;
      storeSession(env, "a@b.co", "u1", "tok-a2");
      releaseVerify.resolve();
      await settled;

      expect(JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-a2",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-a2");
    });

    it("stale OAuth user response cannot overwrite a response-first live user", async () => {
      const userStarted = deferred();
      const releaseUser = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.endsWith("/auth/v1/user")) {
            userStarted.resolve();
            return releaseUser.promise.then(() =>
              http({ id: "u2", email: "b@b.co", user_metadata: {} }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      seedOAuthState(env.storage, "state-1");
      const pending = env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u2"), "state-1"));
      const settled = expect(pending).rejects.toMatchObject({ code: "mfa_required" });
      await userStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      releaseUser.resolve();
      await settled;

      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
    });

    it("older same-session factor response cannot clear a newer identical TOTP barrier", async () => {
      const factorReleases: Array<ReturnType<typeof deferred>> = [];
      const factorBodies: unknown[] = [];
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.endsWith("/auth/v1/user")) {
            const index = factorReleases.length;
            const release = deferred();
            factorReleases.push(release);
            return release.promise.then(() => http(factorBodies[index]));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      env.storage.removeItem("nexusMfaAssuredToken");

      const older = env.cloud.needsSecondFactor();
      const olderSettled = expect(older).rejects.toMatchObject({ code: "mfa_required" });
      const newer = env.cloud.needsSecondFactor();
      expect(factorReleases).toHaveLength(2);
      factorBodies[1] = {
        id: "u1",
        factors: [{ id: "fac-1", factor_type: "totp", status: "verified" }],
      };
      factorReleases[1].resolve();
      await expect(newer).resolves.toBe(true);

      factorBodies[0] = { id: "u1", factors: [] };
      factorReleases[0].resolve();
      await olderSettled;
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
    });

    it("pointer-only B state survives an A grant storage failure", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        handler: () => passwordPayload,
      });
      await env.cloud.signIn("a@b.co", "parola");
      const aBefore = env.storage.getItem("a@b.co_nexusCloudSession");
      storeSession(env, "b@b.co", "u2", "tok-b");
      // storeSession also changes active user; recreate the pointer-only mid-sign-in state.
      env.storage.setItem("nexusCurrentUser", "a@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-b");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      const setItem = env.storage.setItem;
      env.storage.setItem = (key: string, value: string) => {
        if (key === "a@b.co_nexusCloudSession") throw new Error("quota");
        setItem(key, value);
      };

      await expect(env.cloud.signIn("a@b.co", "parola")).rejects.toMatchObject({
        code: "mfa_required",
      });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(aBefore);
      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("newer empty factor response cannot clear while an older verified response is in flight", async () => {
      const factorReleases: Array<ReturnType<typeof deferred>> = [];
      const factorBodies: unknown[] = [];
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.endsWith("/auth/v1/user")) {
            const index = factorReleases.length;
            const release = deferred();
            factorReleases.push(release);
            return release.promise.then(() => http(factorBodies[index]));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      env.storage.removeItem("nexusMfaAssuredToken");

      const older = env.cloud.needsSecondFactor();
      const newer = env.cloud.needsSecondFactor();
      expect(factorReleases).toHaveLength(2);
      factorBodies[1] = { id: "u1", factors: [] };
      factorReleases[1].resolve();
      const newerOutcome = await newer.then(
        () => null,
        (error: unknown) => error,
      );
      factorBodies[0] = {
        id: "u1",
        factors: [{ id: "fac-1", factor_type: "totp", status: "verified" }],
      };
      factorReleases[0].resolve();
      const olderOutcome = await older.then(
        () => null,
        (error: unknown) => error,
      );

      expect(newerOutcome).toMatchObject({ code: "mfa_required" });
      expect(olderOutcome).toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
    });

    it("logged-out OAuth read errors cannot hide a response-first B state", async () => {
      const userStarted = deferred();
      const releaseUser = deferred();
      const env = load({
        config: CONFIG,
        assure: false,
        fetchOverride: (call) => {
          if (call.url.endsWith("/auth/v1/user")) {
            userStarted.resolve();
            return releaseUser.promise.then(() =>
              http({ id: "u1", email: "a@b.co", user_metadata: {} }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      seedOAuthState(env.storage, "state-1");
      const pending = env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), "state-1"));
      const outcome = pending.then(
        () => null,
        (error: unknown) => error,
      );
      await userStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      const getItem = env.storage.getItem;
      env.storage.getItem = () => {
        throw new Error("storage read failed");
      };
      releaseUser.resolve();

      expect(await outcome).toMatchObject({ code: "mfa_required" });
      env.storage.getItem = getItem;
      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("marker advancement cannot absorb a newer discovery nonce", async () => {
      const factorStarted = deferred();
      const releaseFactor = deferred();
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.endsWith("/auth/v1/user")) {
            factorStarted.resolve();
            return releaseFactor.promise.then(() => http({ id: "u1", factors: [] }));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      env.storage.removeItem("nexusMfaAssuredToken");
      const pending = env.cloud.needsSecondFactor();
      const outcome = pending.then(
        () => null,
        (error: unknown) => error,
      );
      await factorStarted.promise;
      const removeItem = env.storage.removeItem;
      let injected = false;
      env.storage.removeItem = (key: string) => {
        if (key === "nexusMfaEnrolled" && !injected) {
          injected = true;
          env.storage.setItem("nexusMfaDiscovery", "N2");
          env.storage.setItem("nexusMfaEnrolled", "1");
          env.storage.setItem("nexusMfaPending", "1");
          env.storage.setItem("nexusSessionAal", "aal1");
        }
        removeItem(key);
      };
      releaseFactor.resolve();

      expect(await outcome).toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("nexusMfaDiscovery")).toBe("N2");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
    });

    it("completed discovery tombstone does not block an immediate legitimate retry", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        handler: (call) =>
          call.url.includes("grant_type=password") ? passwordPayload : { id: "u1", factors: [] },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const clock = vi.spyOn(Date, "now").mockReturnValue(1700000000000);
      try {
        await expect(env.cloud.needsSecondFactor()).resolves.toBe(false);
        await expect(env.cloud.needsSecondFactor()).resolves.toBe(false);
      } finally {
        clock.mockRestore();
      }
    });

    it("pre-existing cross-tab discovery blocks an empty response from clearing MFA", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        handler: (call) =>
          call.url.includes("grant_type=password") ? passwordPayload : { id: "u1", factors: [] },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      env.storage.removeItem("nexusMfaAssuredToken");
      const token = String(passwordPayload.access_token);
      let hash = 2166136261;
      for (let i = 0; i < token.length; i++) {
        hash ^= token.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      env.storage.setItem(
        "nexusMfaDiscoveryOp_other-tab",
        JSON.stringify({
          id: "other-tab",
          owner: "a@b.co",
          userId: "u1",
          tokenHash: `${(hash >>> 0).toString(36)}:${token.length}`,
          started: Date.now() - 1000,
          completed: 0,
        }),
      );

      await expect(env.cloud.needsSecondFactor()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBeNull();
    });

    it("pointed-session read failure cannot prove a different candidate account safe", async () => {
      const userStarted = deferred();
      const releaseUser = deferred();
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.endsWith("/auth/v1/user")) {
            userStarted.resolve();
            return releaseUser.promise.then(() =>
              http({ id: "u3", email: "b@b.co", user_metadata: {} }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      storeSession(env, "b@b.co", "u2", "tok-u2");
      env.storage.setItem("nexusCurrentUser", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "B@B.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u2");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      const bBefore = env.storage.getItem("b@b.co_nexusCloudSession");
      seedOAuthState(env.storage, "state-1");
      const pending = env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u3"), "state-1"));
      const outcome = pending.then(
        () => null,
        (error: unknown) => error,
      );
      await userStarted.promise;
      const getItem = env.storage.getItem;
      let failed = false;
      env.storage.getItem = (key: string) => {
        if (!failed && key === "b@b.co_nexusCloudSession") {
          failed = true;
          throw new Error("pointed read failed");
        }
        return getItem(key);
      };
      releaseUser.resolve();

      expect(await outcome).toMatchObject({ code: "mfa_required" });
      env.storage.getItem = getItem;
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBe(bBefore);
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("B@B.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-u2");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("every pointed case-variant record must be compatible with the candidate", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.endsWith("/auth/v1/user")) {
            return Promise.resolve(http({ id: "u2", email: "b@b.co", user_metadata: {} }));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const upper = {
        accessToken: "tok-u2",
        refreshToken: "ref-u2",
        expiresAt: Date.now() + 3600000,
        userId: "u2",
        email: "B@B.co",
      };
      const lower = {
        accessToken: "tok-u3",
        refreshToken: "ref-u3",
        expiresAt: Date.now() + 3600000,
        userId: "u3",
        email: "b@b.co",
      };
      env.storage.setItem("B@B.co_nexusCloudSession", JSON.stringify(upper));
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(lower));
      env.storage.setItem("nexusCloudSessionOwner", "B@B.co");
      env.storage.setItem("nexusCurrentUser", "a@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u3");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      const upperBefore = env.storage.getItem("B@B.co_nexusCloudSession");
      const lowerBefore = env.storage.getItem("b@b.co_nexusCloudSession");

      seedOAuthState(env.storage, "state-1");
      const outcome = await env.cloud
        .completeOAuthFromHash(oauthHash(oauthJwt("u2"), "state-1"))
        .then(
          () => null,
          (error: unknown) => error,
        );
      expect(outcome).toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("B@B.co_nexusCloudSession")).toBe(upperBefore);
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBe(lowerBefore);
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("B@B.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-u3");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("canonically consistent case variants cannot migrate a conflicting account's data", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "A@B.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=refresh_token")) {
            return Promise.resolve(
              http({
                access_token: "tok-u1-new",
                refresh_token: "ref-u1-new",
                expires_in: 3600,
                user: { id: "u1", email: "b@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      const upper = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: 0,
        userId: "u1",
        email: "A@B.co",
      };
      const lower = {
        accessToken: "tok-u2",
        refreshToken: "ref-u2",
        expiresAt: Date.now() + 3600000,
        userId: "u2",
        email: "a@b.co",
      };
      env.storage.setItem("A@B.co_nexusCloudSession", JSON.stringify(upper));
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(lower));
      env.storage.setItem("a@b.co_nexusDarkMode", "u2-private");
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem("nexusCurrentUser", "A@B.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u2");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      const upperBefore = env.storage.getItem("A@B.co_nexusCloudSession");
      const lowerBefore = env.storage.getItem("a@b.co_nexusCloudSession");

      await expect(env.cloud.session()).resolves.toBeNull();
      expect(env.storage.getItem("A@B.co_nexusCloudSession")).toBe(upperBefore);
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(lowerBefore);
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("u2-private");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("A@B.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-u2");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("owner alias without a session record cannot migrate another account's private data", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "A@B.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=refresh_token")) {
            return Promise.resolve(
              http({
                access_token: "tok-u1-new",
                refresh_token: "ref-u1-new",
                expires_in: 3600,
                user: { id: "u1", email: "b@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      const upper = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: 0,
        userId: "u1",
        email: "A@B.co",
      };
      env.storage.setItem("A@B.co_nexusCloudSession", JSON.stringify(upper));
      env.storage.setItem("a@b.co_nexusDarkMode", "u2-private");
      env.storage.setItem("nexusOwnerAlias:u2", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem("nexusCurrentUser", "A@B.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u2");
      env.storage.setItem("nexusMfaEnrolled", "1");
      env.storage.setItem("nexusSessionAal", "aal1");
      env.storage.setItem("nexusMfaPending", "1");
      const upperBefore = env.storage.getItem("A@B.co_nexusCloudSession");

      await expect(env.cloud.session()).resolves.toBeNull();
      expect(env.storage.getItem("A@B.co_nexusCloudSession")).toBe(upperBefore);
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("u2-private");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("nexusOwnerAlias:u2")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("A@B.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-u2");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal1");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("syncState alias migration rejects a conflicting source session", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state")) return Promise.resolve(http([]));
          return Promise.resolve(http({}));
        },
      });
      const bSession = {
        accessToken: "tok-u2",
        refreshToken: "ref-u2",
        expiresAt: Date.now() + 3600000,
        userId: "u2",
        email: "b@b.co",
      };
      const aSession = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "a@b.co",
      };
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(bSession));
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(aSession));
      env.storage.setItem("a@b.co_nexusDarkMode", "u1-private");
      env.storage.setItem("nexusOwnerAlias:u2", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u2");
      const bBefore = env.storage.getItem("b@b.co_nexusCloudSession");
      const aBefore = env.storage.getItem("a@b.co_nexusCloudSession");

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBe(bBefore);
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(aBefore);
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("u1-private");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("nexusOwnerAlias:u2")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
    });

    it("syncState migration aborts when a target data read fails", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state")) return Promise.resolve(http([]));
          return Promise.resolve(http({}));
        },
      });
      const session = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "b@b.co",
      };
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(session));
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u1");
      env.storage.setItem("a@b.co_nexusDarkMode", "source-private");
      env.storage.setItem("b@b.co_nexusDarkMode", "target-private");
      const getItem = env.storage.getItem;
      let fail = true;
      env.storage.getItem = (key: string) => {
        if (fail && key === "b@b.co_nexusDarkMode") {
          fail = false;
          throw new Error("storage denied");
        }
        return getItem(key);
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("source-private");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBe("target-private");
    });

    it("syncState migration aborts when a source data read fails", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state")) return Promise.resolve(http([]));
          return Promise.resolve(http({}));
        },
      });
      const session = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "b@b.co",
      };
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(session));
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u1");
      env.storage.setItem("a@b.co_nexusDarkMode", "source-private");
      const getItem = env.storage.getItem;
      let fail = true;
      env.storage.getItem = (key: string) => {
        if (fail && key === "a@b.co_nexusDarkMode") {
          fail = false;
          throw new Error("storage denied");
        }
        return getItem(key);
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("source-private");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBeNull();
    });

    it("syncState migration preserves conflicting source and target values", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state")) return Promise.resolve(http([]));
          return Promise.resolve(http({}));
        },
      });
      const session = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "b@b.co",
      };
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(session));
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u1");
      env.storage.setItem("a@b.co_nexusDarkMode", "source-private");
      env.storage.setItem("b@b.co_nexusDarkMode", "target-private");

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("source-private");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBe("target-private");
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBe("a@b.co");
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
    });

    it("syncState alias migration snapshots the canonical owner after mixed-case active user", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "B@B.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(
              http([
                {
                  key: "nexusDarkMode",
                  value: "true",
                  updated_at: "2026-12-28T00:00:00.000Z",
                },
              ]),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      const session = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "b@b.co",
      };
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(session));
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u1");
      env.storage.setItem("a@b.co_nexusDarkMode", "true");
      env.storage.setItem("a@b.co_nexusInstantNotif:quietEnabled", "true");
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({
          nexusDarkMode: { h: "old", t: "2026-12-27T00:00:00.000Z" },
        }),
      );

      await expect(env.cloud.syncState()).resolves.toMatchObject({ removed: 0 });
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBe("true");
      expect(env.storage.getItem("a@b.co_nexusInstantNotif:quietEnabled")).toBeNull();
      expect(env.storage.getItem("b@b.co_nexusInstantNotif:quietEnabled")).toBe("true");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBe("b@b.co");
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
    });

    it("syncState alias migration includes a mixed-case source key without remote deletion", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(
              http([
                {
                  key: "nexusDarkMode",
                  value: "u1-private",
                  updated_at: "2026-12-28T00:00:00.000Z",
                },
              ]),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      const session = {
        accessToken: "tok-u1",
        refreshToken: "ref-u1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "b@b.co",
      };
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(session));
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-u1");
      env.storage.setItem("A@B.co_nexusDarkMode", "u1-private");
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({
          nexusDarkMode: { h: "old", t: "2026-12-27T00:00:00.000Z" },
        }),
      );

      await expect(env.cloud.syncState()).resolves.toMatchObject({ removed: 0 });
      expect(env.storage.getItem("A@B.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBe("u1-private");
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBe("b@b.co");
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
    });

    it("syncState rejects raw active owner when alias already equals fresh", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "A@B.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(
              http([
                {
                  key: "nexusDarkMode",
                  value: "u1-private",
                  updated_at: "2026-12-28T00:00:00.000Z",
                },
              ]),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusCurrentUser", "A@B.co");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("a@b.co_nexusDarkMode", "u1-private");
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({ nexusDarkMode: { h: "old", t: "2026-12-27T00:00:00.000Z" } }),
      );
      const sessionBefore = env.storage.getItem("a@b.co_nexusCloudSession");
      const metaBefore = env.storage.getItem("nexusCloudMeta:u1");

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("nexusCurrentUser")).toBe("A@B.co");
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(sessionBefore);
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("u1-private");
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCloudMeta:u1")).toBe(metaBefore);
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
    });

    it("syncState rejects case-only alias instead of treating it as a successful noop", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(
              http([
                { key: "nexusDarkMode", value: "remote", updated_at: "2026-12-28T00:00:00.000Z" },
              ]),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "A@B.co");
      env.storage.setItem("A@B.co_nexusDarkMode", "local");
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({ nexusDarkMode: { h: "old", t: "2026-12-27T00:00:00.000Z" } }),
      );
      const sessionBefore = env.storage.getItem("a@b.co_nexusCloudSession");
      const metaBefore = env.storage.getItem("nexusCloudMeta:u1");

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("A@B.co_nexusDarkMode")).toBe("local");
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(sessionBefore);
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBe("A@B.co");
      expect(env.storage.getItem("nexusCloudMeta:u1")).toBe(metaBefore);
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
    });

    it("syncState never strands a source session when the target session is absent", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: () => Promise.resolve(http({})),
      });
      const session = storeSession(env, "a@b.co", "u1", "tok-u1");
      session.email = "b@b.co";
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(session));
      env.storage.setItem("a@b.co_nexusDarkMode", "local");
      const sessionBefore = env.storage.getItem("a@b.co_nexusCloudSession");

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(sessionBefore);
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("local");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("a@b.co");
    });

    it("signOut preserves an unproven legacy unprefixed session", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: () => Promise.resolve(http({})),
      });
      const legacy = {
        accessToken: "legacy-b",
        refreshToken: "legacy-ref-b",
        expiresAt: Date.now() + 3600000,
        userId: "u2",
        email: "b@b.co",
      };
      env.storage.setItem("nexusCloudSession", JSON.stringify(legacy));
      const legacyBefore = env.storage.getItem("nexusCloudSession");

      await expect(env.cloud.signOut()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("nexusCloudSession")).toBe(legacyBefore);
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBeNull();
    });

    it("signOut rejects a hidden third case-variant session without clearing either account", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "A@B.co",
        fetchOverride: () => Promise.resolve(http({})),
      });
      storeSession(env, "a@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusCurrentUser", "A@B.co");
      const hidden = {
        accessToken: "tok-u2",
        refreshToken: "ref-u2",
        expiresAt: Date.now() + 3600000,
        userId: "u2",
        email: "a@b.co",
      };
      env.storage.setItem("a@B.CO_nexusCloudSession", JSON.stringify(hidden));
      const visibleBefore = env.storage.getItem("a@b.co_nexusCloudSession");
      const hiddenBefore = env.storage.getItem("a@B.CO_nexusCloudSession");

      await expect(env.cloud.signOut()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(visibleBefore);
      expect(env.storage.getItem("a@B.CO_nexusCloudSession")).toBe(hiddenBefore);
      expect(env.storage.getItem("nexusCurrentUser")).toBe("A@B.co");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("a@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-u1");
    });

    it("syncState migration rolls back earlier records when a later write fails", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: () => Promise.resolve(http({})),
      });
      storeSession(env, "b@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("a@b.co_nexusTheme", "dark");
      env.storage.setItem("a@b.co_nexusLanguage", "tr");
      const sessionBefore = env.storage.getItem("b@b.co_nexusCloudSession");
      const setItem = env.storage.setItem;
      let fail = true;
      env.storage.setItem = (key: string, value: string) => {
        if (fail && key === "b@b.co_nexusLanguage") {
          fail = false;
          throw new Error("quota");
        }
        setItem(key, value);
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("dark");
      expect(env.storage.getItem("b@b.co_nexusTheme")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusLanguage")).toBe("tr");
      expect(env.storage.getItem("b@b.co_nexusLanguage")).toBeNull();
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBe(sessionBefore);
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBe("a@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
    });

    it("completeOAuthFromHash rejects identity-less legacy session replacement", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.endsWith("/auth/v1/user"))
            return Promise.resolve(http({ id: "u1", email: "a@b.co", user_metadata: {} }));
          return Promise.resolve(http({}));
        },
      });
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem(
        "nexusCloudSession",
        JSON.stringify({ accessToken: "B", refreshToken: "RB" }),
      );
      env.storage.setItem("nexusMfaAssuredToken", "old-assurance");
      const legacyBefore = env.storage.getItem("nexusCloudSession");
      seedOAuthState(env.storage, "state-1");

      await expect(
        env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), "state-1")),
      ).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("nexusCloudSession")).toBe(legacyBefore);
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("old-assurance");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
    });

    it("syncState rejects a noncanonical data-key variant before remote deletion", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(
              http([
                { key: "nexusDarkMode", value: "remote", updated_at: "2026-12-28T00:00:00.000Z" },
              ]),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("A@B.co_nexusDarkMode", "local");
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({ nexusDarkMode: { h: "old", t: "2026-12-27T00:00:00.000Z" } }),
      );
      const metaBefore = env.storage.getItem("nexusCloudMeta:u1");

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("A@B.co_nexusDarkMode")).toBe("local");
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("nexusCloudMeta:u1")).toBe(metaBefore);
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBe("a@b.co");
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
    });

    it("syncState final active-user failure leaves a persistent barrier and no false success", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: () => Promise.resolve(http([])),
      });
      const oldSession = {
        accessToken: "t-old",
        refreshToken: "r-old",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "b@b.co",
      };
      const newSession = {
        accessToken: "t-new",
        refreshToken: "r-new",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "b@b.co",
      };
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(oldSession));
      env.storage.setItem("b@b.co_nexusCloudSession", JSON.stringify(newSession));
      env.storage.setItem("a@b.co_nexusDarkMode", "local");
      env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "t-old");
      const setItem = env.storage.setItem;
      let fail = true;
      env.storage.setItem = (key: string, value: string) => {
        if (fail && key === "nexusCurrentUser") {
          fail = false;
          throw new Error("quota");
        }
        setItem(key, value);
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBe("local");
      expect(env.storage.getItem("b@b.co_nexusDarkMode")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).not.toBeNull();
    });

    it("writeSession adopt failure preserves restored session and sets shared barrier", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "A@B.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(
              http({
                access_token: "tok-new",
                refresh_token: "ref-new",
                expires_in: 3600,
                user: { id: "u1", email: "a@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      const oldSession = {
        accessToken: "tok-old",
        refreshToken: "ref-old",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "A@B.co",
      };
      env.storage.setItem("A@B.co_nexusCloudSession", JSON.stringify(oldSession));
      env.storage.setItem("A@B.co_nexusTheme", "dark");
      env.storage.setItem("nexusCloudSessionOwner", "A@B.co");
      env.storage.setItem("nexusMfaAssuredToken", "tok-old");
      const sessionBefore = env.storage.getItem("A@B.co_nexusCloudSession");
      const setItem = env.storage.setItem;
      let fail = true;
      env.storage.setItem = (key: string, value: string) => {
        if (fail && key === "nexusCurrentUser" && value === "a@b.co") {
          fail = false;
          throw new Error("quota");
        }
        setItem(key, value);
      };

      await expect(env.cloud.signIn("a@b.co", "parola")).rejects.toMatchObject({
        code: expect.stringMatching(/^mfa_/),
      });
      expect(env.storage.getItem("A@B.co_nexusCloudSession")).toBe(sessionBefore);
      expect(env.storage.getItem("A@B.co_nexusTheme")).toBe("dark");
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBe("A@B.co");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
    });

    it("migration rollback preserves a response-first target value", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: () => Promise.resolve(http({})),
      });
      storeSession(env, "b@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("a@b.co_nexusTheme", "source-old");
      const setItem = env.storage.setItem;
      let injected = false;
      env.storage.setItem = (key: string, value: string) => {
        if (!injected && key === "b@b.co_nexusTheme") {
          injected = true;
          setItem(key, "response-first-new");
          throw new Error("quota");
        }
        setItem(key, value);
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("source-old");
      expect(env.storage.getItem("b@b.co_nexusTheme")).toBe("response-first-new");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("signOut does not delete response-first replacements of proven session images", async () => {
      const env = load({ config: null, assure: false, user: "a@b.co" });
      const visible = JSON.stringify({
        accessToken: "t1",
        refreshToken: "r1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "a@b.co",
      });
      const replacement = JSON.stringify({
        accessToken: "t2",
        refreshToken: "r2",
        expiresAt: Date.now() + 3600000,
        userId: "u2",
        email: "a@b.co",
      });
      env.storage.setItem("a@b.co_nexusCloudSession", visible);
      env.storage.setItem("A@B.co_nexusCloudSession", visible);
      env.storage.setItem("nexusCloudSession", visible);
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "t1");
      const setItem = env.storage.setItem;
      const removeItem = env.storage.removeItem;
      let injected = false;
      env.storage.removeItem = (key: string) => {
        if (!injected && key === "a@b.co_nexusCloudSession") {
          injected = true;
          setItem("A@B.co_nexusCloudSession", replacement);
          setItem("nexusCloudSession", replacement);
        }
        removeItem(key);
      };

      await expect(env.cloud.signOut()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("A@B.co_nexusCloudSession")).toBe(replacement);
      expect(env.storage.getItem("nexusCloudSession")).toBe(replacement);
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("syncState revalidates the strict local image before every remote DELETE", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(
              http([
                { key: "nexusDarkMode", value: "remote", updated_at: "2026-12-28T00:00:00.000Z" },
              ]),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({ nexusDarkMode: { h: "old", t: "2026-12-27T00:00:00.000Z" } }),
      );
      const getItem = env.storage.getItem;
      const setItem = env.storage.setItem;
      let injected = false;
      env.storage.getItem = (key: string) => {
        const value = getItem(key);
        if (!injected && key === "nexusCloudMeta:u1") {
          injected = true;
          // Strict snapshot has already completed; this variant must invalidate the DELETE.
          setItem("A@B.co_nexusDarkMode", "response-first");
        }
        return value;
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("A@B.co_nexusDarkMode")).toBe("response-first");
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
    });

    it("migration commit revalidates a target before each successful write", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "b@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(http([]));
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "b@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("a@b.co_nexusTheme", "source-old");
      env.storage.setItem("a@b.co_nexusLanguage", "tr");
      const removeItem = env.storage.removeItem;
      let injected = false;
      env.storage.removeItem = (key: string) => {
        if (!injected && key === "a@b.co_nexusTheme") {
          injected = true;
          removeItem(key);
          // The second target is created after preflight but before its own write.
          env.storage.setItem("b@b.co_nexusLanguage", "response-first-new");
          return;
        }
        removeItem(key);
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("b@b.co_nexusLanguage")).toBe("response-first-new");
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("source-old");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("writeSession revalidates the candidate image before writing credentials", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(
              http({
                access_token: "tok-new",
                refresh_token: "ref-new",
                expires_in: 3600,
                user: { id: "u1", email: "a@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      const replacement = JSON.stringify({
        accessToken: "tok-response-first",
        refreshToken: "ref-response-first",
        expiresAt: Date.now() + 3600000,
        userId: "u2",
        email: "a@b.co",
      });
      const removeItem = env.storage.removeItem;
      let injected = false;
      env.storage.removeItem = (key: string) => {
        if (!injected && key === "nexusMfaAssuredToken") {
          injected = true;
          removeItem(key);
          // Response-first credential after the guard/image and before candidate setItem.
          env.storage.setItem("a@b.co_nexusCloudSession", replacement);
          return;
        }
        removeItem(key);
      };

      await expect(env.cloud.signIn("a@b.co", "parola")).rejects.toMatchObject({
        code: expect.stringMatching(/^mfa_/),
      });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(replacement);
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("grant no-op candidate cannot legacy-revoke away the fresh-runtime barrier", async () => {
      const now = 1700000000000;
      const clock = vi.spyOn(Date, "now").mockReturnValue(now);
      try {
        const env = load({
          config: CONFIG,
          assure: false,
          user: "a@b.co",
          fetchOverride: (call) => {
            if (call.url.includes("grant_type=password")) {
              return Promise.resolve(
                http({
                  access_token: "tok-b",
                  refresh_token: "ref-b",
                  expires_in: 3600,
                  user: { id: "u2", email: "b@b.co" },
                }),
              );
            }
            return Promise.resolve(http({}));
          },
        });
        const rawB = JSON.stringify({
          accessToken: "tok-b",
          refreshToken: "ref-b",
          expiresAt: now + 3600 * 1000 - 60 * 1000,
          userId: "u2",
          email: "b@b.co",
          name: "",
          avatar: "",
        });
        env.storage.setItem("b@b.co_nexusCloudSession", rawB);
        env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
        const setItem = env.storage.setItem;
        let fail = true;
        env.storage.setItem = (key: string, value: string) => {
          if (fail && key === "nexusCloudSessionOwner" && value === "b@b.co") {
            fail = false;
            throw new Error("quota");
          }
          setItem(key, value);
        };

        await expect(env.cloud.signIn("b@b.co", "parola")).rejects.toMatchObject({
          code: expect.stringMatching(/^mfa_/),
        });
        expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBe(rawB);
        expect(env.storage.getItem("nexusMfaPending")).toBe("1");
        const entries = [...env.storage._map.entries()];
        const fresh = load({ config: CONFIG, assure: false });
        fresh.storage._map.clear();
        entries.forEach(([key, value]) => fresh.storage.setItem(key, value));
        await expect(fresh.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      } finally {
        clock.mockRestore();
      }
    });

    it("grant migration handled records do not suppress outer retry after rollback failure", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=refresh_token")) {
            return Promise.resolve(
              http({
                access_token: "new-b",
                refresh_token: "ref-b",
                expires_in: 3600,
                user: { id: "u1", email: "b@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-a");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));
      const oldA = env.storage.getItem("a@b.co_nexusCloudSession");
      const setItem = env.storage.setItem;
      let failFinal = true;
      let failRollback = true;
      env.storage.setItem = (key: string, value: string) => {
        if (failFinal && key === "nexusCurrentUser" && value === "b@b.co") {
          failFinal = false;
          throw new Error("quota");
        }
        if (!failFinal && failRollback && key === "a@b.co_nexusCloudSession" && value === oldA) {
          failRollback = false;
          throw new Error("rollback quota");
        }
        setItem(key, value);
      };

      await expect(env.cloud.session()).resolves.toBeNull();
      expect(failFinal).toBe(false);
      expect(failRollback).toBe(false);
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(oldA);
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBeNull();
    });

    it("grant migration does not roll back the same source twice", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=refresh_token")) {
            return Promise.resolve(
              http({
                access_token: "new-b",
                refresh_token: "ref-b",
                expires_in: 3600,
                user: { id: "u1", email: "b@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-a");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));
      env.storage.setItem("a@b.co_nexusTheme", "source-old");
      env.storage.setItem("a@b.co_nexusLanguage", "tr");
      const setItem = env.storage.setItem;
      const removeItem = env.storage.removeItem;
      let failedSecond = false;
      let injected = false;
      env.storage.setItem = (key: string, value: string) => {
        if (!failedSecond && key === "b@b.co_nexusLanguage") {
          failedSecond = true;
          throw new Error("quota");
        }
        if (failedSecond && !injected && key === "a@b.co_nexusTheme" && value === "source-old") {
          injected = true;
          setItem(key, value); // internal rollback restores the source
          removeItem(key); // response-first deletion before the outer rollback
          return;
        }
        setItem(key, value);
      };

      await expect(env.cloud.session()).resolves.toBeNull();
      expect(injected).toBe(true);
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBeNull();
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("grant pointer-write failure rolls back both accounts and leaves a shared barrier", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(
              http({
                access_token: "new-b",
                refresh_token: "ref-b",
                expires_in: 3600,
                user: { id: "u2", email: "b@b.co" },
              }),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      const oldA = JSON.stringify({
        accessToken: "old-a",
        refreshToken: "r-old-a",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "a@b.co",
      });
      env.storage.setItem("a@b.co_nexusCloudSession", oldA);
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "old-a");
      const setItem = env.storage.setItem;
      let fail = true;
      env.storage.setItem = (key: string, value: string) => {
        if (fail && key === "nexusCloudSessionOwner" && value === "b@b.co") {
          fail = false;
          throw new Error("quota");
        }
        setItem(key, value);
      };

      await expect(env.cloud.signIn("b@b.co", "parola")).rejects.toMatchObject({
        code: expect.stringMatching(/^mfa_/),
      });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(oldA);
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      const entries = [...env.storage._map.entries()];
      const fresh = load({ config: CONFIG, assure: false });
      fresh.storage._map.clear();
      entries.forEach(([key, value]) => fresh.storage.setItem(key, value));
      await expect(fresh.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
    });

    it("OAuth pointer-write failure rolls back both accounts and leaves a shared barrier", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.endsWith("/auth/v1/user")) {
            return Promise.resolve(http({ id: "u2", email: "b@b.co", user_metadata: {} }));
          }
          return Promise.resolve(http({}));
        },
      });
      const oldA = JSON.stringify({
        accessToken: "old-a",
        refreshToken: "r-old-a",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "a@b.co",
      });
      env.storage.setItem("a@b.co_nexusCloudSession", oldA);
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      env.storage.setItem("nexusMfaAssuredToken", "old-a");
      const setItem = env.storage.setItem;
      let fail = true;
      env.storage.setItem = (key: string, value: string) => {
        if (fail && key === "nexusCloudSessionOwner" && value === "b@b.co") {
          fail = false;
          throw new Error("quota");
        }
        setItem(key, value);
      };

      seedOAuthState(env.storage, "state-1");
      await expect(
        env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u2"), "state-1")),
      ).rejects.toMatchObject({ code: expect.stringMatching(/^mfa_/) });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(oldA);
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
      const entries = [...env.storage._map.entries()];
      const fresh = load({ config: CONFIG, assure: false });
      fresh.storage._map.clear();
      entries.forEach(([key, value]) => fresh.storage.setItem(key, value));
      await expect(fresh.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
    });

    it("OAuth final active-user failure leaves a shared barrier for a fresh runtime", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.endsWith("/auth/v1/user")) {
            return Promise.resolve(http({ id: "u2", email: "b@b.co", user_metadata: {} }));
          }
          return Promise.resolve(http({}));
        },
      });
      const setItem = env.storage.setItem;
      let fail = true;
      env.storage.setItem = (key: string, value: string) => {
        if (fail && key === "nexusCurrentUser" && value === "b@b.co") {
          fail = false;
          throw new Error("quota");
        }
        setItem(key, value);
      };

      seedOAuthState(env.storage, "state-1");
      await expect(
        env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u2"), "state-1")),
      ).rejects.toMatchObject({ code: expect.stringMatching(/^mfa_/) });
      const entries = [...env.storage._map.entries()];
      const fresh = load({ config: CONFIG, assure: false });
      fresh.storage._map.clear();
      entries.forEach(([key, value]) => fresh.storage.setItem(key, value));
      expect(fresh.storage.getItem("nexusMfaPending")).toBe("1");
      await expect(fresh.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
    });

    it("OAuth rollback preserves unrelated response-first account data", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.endsWith("/auth/v1/user")) {
            return Promise.resolve(http({ id: "u2", email: "b@b.co", user_metadata: {} }));
          }
          return Promise.resolve(http({}));
        },
      });
      const oldA = JSON.stringify({
        accessToken: "old-a",
        refreshToken: "r-old-a",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "a@b.co",
      });
      env.storage.setItem("a@b.co_nexusCloudSession", oldA);
      env.storage.setItem("nexusCloudSessionOwner", "a@b.co");
      const setItem = env.storage.setItem;
      const getItem = env.storage.getItem;
      const oauthToken = oauthJwt("u2");
      let candidateWritten = false;
      let injected = false;
      let failPointer = true;
      env.storage.setItem = (key: string, value: string) => {
        if (failPointer && key === "nexusCloudSessionOwner" && value === "b@b.co") {
          failPointer = false;
          throw new Error("quota");
        }
        setItem(key, value);
        if (key === "b@b.co_nexusCloudSession" && value.includes(oauthToken))
          candidateWritten = true;
      };
      env.storage.getItem = (key: string) => {
        const value = getItem(key);
        if (candidateWritten && !injected && key === "nexusCloudSessionOwner") {
          injected = true;
          setItem("b@b.co_nexusTheme", "response-first-B");
        }
        return value;
      };

      seedOAuthState(env.storage, "state-1");
      await expect(
        env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u2"), "state-1")),
      ).rejects.toMatchObject({ code: expect.stringMatching(/^mfa_/) });
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBe(oldA);
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("b@b.co_nexusTheme")).toBe("response-first-B");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("signOut cannot retarget null revocation to a response-first B session", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.method === "DELETE" && call.url.includes("nexus_push_tokens")) {
            env.storage.setItem(
              "b@b.co_nexusCloudSession",
              JSON.stringify({
                accessToken: "tok-b",
                refreshToken: "ref-b",
                expiresAt: Date.now() + 3600000,
                userId: "u2",
                email: "b@b.co",
              }),
            );
            env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
            env.storage.setItem("nexusCurrentUser", "b@b.co");
            env.storage.setItem("nexusMfaAssuredToken", "tok-b");
            env.storage.setItem("nexusMfaEnrolled", "1");
            env.storage.setItem("nexusSessionAal", "aal2");
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-a");
      env.storage.setItem(
        "a@b.co_nexusPushToken",
        JSON.stringify({ token: "push-a", at: Date.now() }),
      );

      await expect(env.cloud.signOut()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).not.toBeNull();
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal2");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("syncState does not mutate a stale exact-key snapshot", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(http([]));
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem("a@b.co_nexusTheme", "old");
      let hash = 2166136261;
      for (let i = 0; i < "old".length; i++) {
        hash ^= "old".charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({
          nexusTheme: { h: `${(hash >>> 0).toString(36)}:3`, t: "2026-12-27T00:00:00.000Z" },
        }),
      );
      const getItem = env.storage.getItem;
      const setItem = env.storage.setItem;
      let injected = false;
      env.storage.getItem = (key: string) => {
        const value = getItem(key);
        if (!injected && key === "nexusCloudMeta:u1") {
          injected = true;
          setItem("a@b.co_nexusTheme", "response-first-new");
        }
        return value;
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("response-first-new");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("refresh revocation cannot delete B written during the stored-session read", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-a");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));
      const pending = env.cloud.session();
      await refreshStarted.promise;
      const getItem = env.storage.getItem;
      const setItem = env.storage.setItem;
      let sessionReads = 0;
      env.storage.getItem = (key: string) => {
        const value = getItem(key);
        if (key === "a@b.co_nexusCloudSession") {
          sessionReads++;
          if (sessionReads === 2) {
            // Return A's image to the catch, but install complete B state response-first.
            setItem(
              "b@b.co_nexusCloudSession",
              JSON.stringify({
                accessToken: "tok-b",
                refreshToken: "ref-b",
                expiresAt: Date.now() + 3600000,
                userId: "u2",
                email: "b@b.co",
              }),
            );
            setItem("nexusCloudSessionOwner", "b@b.co");
            setItem("nexusCurrentUser", "b@b.co");
            setItem("nexusMfaAssuredToken", "tok-b");
            setItem("nexusMfaEnrolled", "1");
            setItem("nexusSessionAal", "aal2");
          }
        }
        return value;
      };
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).not.toBeNull();
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("tok-b");
      expect(env.storage.getItem("nexusMfaEnrolled")).toBe("1");
      expect(env.storage.getItem("nexusSessionAal")).toBe("aal2");
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("syncState does not absorb an exact-key addition into the DELETE baseline", async () => {
      const env = load({
        config: CONFIG,
        assure: false,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("/rest/v1/nexus_user_state") && call.method === "GET") {
            return Promise.resolve(
              http([
                { key: "nexusTheme", value: "remote", updated_at: "2026-12-28T00:00:00.000Z" },
              ]),
            );
          }
          return Promise.resolve(http({}));
        },
      });
      storeSession(env, "a@b.co", "u1", "tok-u1");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");
      env.storage.setItem(
        "nexusCloudMeta:u1",
        JSON.stringify({ nexusTheme: { h: "old", t: "2026-12-27T00:00:00.000Z" } }),
      );
      const getItem = env.storage.getItem;
      const setItem = env.storage.setItem;
      let injected = false;
      env.storage.getItem = (key: string) => {
        const value = getItem(key);
        if (!injected && key === "nexusCloudMeta:u1") {
          injected = true;
          setItem("a@b.co_nexusTheme", "response-first-new");
        }
        return value;
      };

      await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("response-first-new");
      expect(env.calls.some((call) => call.method === "DELETE")).toBe(false);
      expect(env.storage.getItem("nexusMfaPending")).toBe("1");
    });

    it("account deletion cleanup removes only the target local data and credentials", () => {
      const env = load({ config: null, user: "Ensar@Gmail.com" });
      env.storage.setItem("Ensar@Gmail.com_nexusTheme", "dark");
      env.storage.setItem("ensar@gmail.com_nexusPairedDevices", "[]");
      env.storage.setItem("other@b.co_nexusTheme", "light");
      env.storage.setItem("nexusCloudMeta:u1", "{}");
      env.storage.setItem("nexusOwnerAlias:u1", "ensar@gmail.com");
      env.storage.setItem("nexus_pw_ensar@gmail.com", "v2:salt:hash");
      const removePassword = vi.fn(() => true);
      env.win.nexusLocalPassword = { remove: removePassword };

      const ok = env.cloud.clearLocalAccountData({
        email: "ensar@gmail.com",
        userId: "u1",
      });

      expect(ok).toBe(true);
      expect(env.storage.getItem("Ensar@Gmail.com_nexusTheme")).toBeNull();
      expect(env.storage.getItem("ensar@gmail.com_nexusPairedDevices")).toBeNull();
      expect(env.storage.getItem("other@b.co_nexusTheme")).toBe("light");
      expect(env.storage.getItem("nexusCloudMeta:u1")).toBeNull();
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
      expect(removePassword).toHaveBeenCalledWith("ensar@gmail.com");
    });

    it("account cleanup reports storage failure and preserves a different active user", () => {
      const env = load({ config: null, user: "other@b.co" });
      env.storage.setItem("a@b.co_nexusTheme", "dark");
      env.storage.setItem("other@b.co_nexusTheme", "light");
      env.storage.setItem("nexusCloudSessionOwner", "other@b.co");
      env.win.nexusLocalPassword = { remove: vi.fn(() => true) };
      const removeItem = env.storage.removeItem;
      env.storage.removeItem = (key: string) => {
        if (key === "a@b.co_nexusTheme") throw new Error("storage denied");
        removeItem(key);
      };

      const ok = env.cloud.clearLocalAccountData({ email: "a@b.co", userId: "u1" });

      expect(ok).toBe(false);
      expect(env.storage.getItem("nexusCurrentUser")).toBe("other@b.co");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("other@b.co");
      expect(env.storage.getItem("other@b.co_nexusTheme")).toBe("light");
    });

    it("account cleanup never wipes a longer owner-prefix collision", () => {
      const env = load({ config: null, user: "ann@example.com" });
      env.storage.setItem("ann@example.com_nexusTheme", "dark");
      env.storage.setItem(
        "ann@example.com_x.org_nexusLanSecrets",
        JSON.stringify({ important: "OTHER-ACCOUNT" }),
      );
      env.win.nexusLocalPassword = { remove: vi.fn(() => true) };

      const ok = env.cloud.clearLocalAccountData({ email: "ann@example.com", userId: "u1" });

      expect(ok).toBe(false); // belirsiz anahtar silinmez; başarı yalanı söylenmez
      expect(env.storage.getItem("ann@example.com_nexusTheme")).toBeNull();
      expect(env.storage.getItem("ann@example.com_x.org_nexusLanSecrets")).toBe(
        JSON.stringify({ important: "OTHER-ACCOUNT" }),
      );
    });

    it("account cleanup and strict snapshot never claim a quiet-key owner collision", () => {
      const env = load({ config: null, user: "a@b.co" });
      const full = "a@b.co_nexusNotif_quietEnabled";
      env.storage.setItem(full, "OTHER-ACCOUNT");
      env.win.nexusLocalPassword = { remove: vi.fn(() => true) };

      expect(env.cloud._internal.snapshotState("a@b.co", true)).toBeNull();
      expect(env.cloud.exportBackup().keys).not.toHaveProperty("nexusNotif_quietEnabled");
      const ok = env.cloud.clearLocalAccountData({ email: "a@b.co", userId: "u1" });

      expect(ok).toBe(false);
      expect(env.storage.getItem(full)).toBe("OTHER-ACCOUNT");
    });

    it("reverse owner parse cannot claim, export, import or clean a multi-parse legacy key", () => {
      const owner = "a@b.co_nexusnotif";
      const full = "a@b.co_nexusnotif_quietEnabled";
      const importFull = "a@b.co_nexusnotif_quietStart";
      const env = load({ config: null, user: owner });
      env.storage.setItem(full, "OTHER-ACCOUNT");
      env.win.nexusLocalPassword = { remove: vi.fn(() => true) };

      const strict = env.cloud._internal.snapshotState(owner, true);
      const exported = env.cloud.exportBackup();
      const imported = env.cloud.importBackup({
        app: "nexus-backup",
        version: 1,
        keys: { quietStart: "IMPORT-ATTACK" },
        devices: [],
      });
      const afterImport = env.storage.getItem(importFull);
      const ok = env.cloud.clearLocalAccountData({ email: owner, userId: "u-long" });

      expect({
        strict,
        exportedQuietKey: Object.prototype.hasOwnProperty.call(exported.keys, "quietEnabled"),
        importedKeys: imported.keys,
        afterImport,
        ok,
        remaining: env.storage.getItem(full),
        remainingImport: env.storage.getItem(importFull),
      }).toEqual({
        strict: null,
        exportedQuietKey: false,
        importedKeys: 0,
        afterImport: null,
        ok: false,
        remaining: "OTHER-ACCOUNT",
        remainingImport: null,
      });
    });

    it("refresh revocation treats a case-only owner change as the same cloud user", async () => {
      const refreshStarted = deferred();
      const releaseRefresh = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password")) {
            return Promise.resolve(http(passwordPayload));
          }
          if (call.url.includes("grant_type=refresh_token")) {
            refreshStarted.resolve();
            return releaseRefresh.promise.then(() => http({ message: "expired" }, 401));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      stale.expiresAt = 0;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

      const pending = env.cloud.session();
      await refreshStarted.promise;
      env.storage.setItem("nexusCurrentUser", "A@B.CO");
      releaseRefresh.resolve();
      await expect(pending).resolves.toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
    });

    it("account cleanup works after signOut with the captured owner spelling", async () => {
      const env = load({ config: null, user: "Ensar@Gmail.com" });
      const session = {
        accessToken: "tok-1",
        refreshToken: "ref-1",
        expiresAt: Date.now() + 3600000,
        userId: "u1",
        email: "ensar@gmail.com",
      };
      env.storage.setItem("Ensar@Gmail.com_nexusCloudSession", JSON.stringify(session));
      env.storage.setItem("nexusCloudSessionOwner", "ensar@gmail.com");
      env.storage.setItem("nexusMfaAssuredToken", "tok-1");
      env.storage.setItem("Ensar@Gmail.com_nexusTheme", "dark");
      env.win.nexusLocalPassword = { remove: vi.fn(() => true) };
      const deleteTarget = {
        email: env.storage.getItem("nexusCurrentUser") || session.email,
        userId: session.userId,
      };

      await env.cloud.signOut();
      expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
      expect(env.cloud.clearLocalAccountData(deleteTarget)).toBe(true);
      expect(env.storage.getItem("Ensar@Gmail.com_nexusTheme")).toBeNull();
    });

    it("account deletion never retargets a different active user after the REST response", async () => {
      const deleteStarted = deferred();
      const releaseDelete = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("/functions/v1/delete-account")) {
            deleteStarted.resolve();
            return releaseDelete.promise.then(() => http({ deleted: true }));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("a@b.co_nexusTheme", "dark");
      env.storage.setItem("b@b.co_nexusTheme", "light");
      env.storage.setItem("nexus_pw_b@b.co", "v2:salt:hash-b");

      const pending = env.cloud.deleteAccount();
      const settled = expect(pending).rejects.toMatchObject({ code: "local-cleanup" });
      await deleteStarted.promise;
      // Diğer sekme B yazdı fakat storage event task'ı henüz bu sekmeye ulaşmadı.
      storeSession(env, "b@b.co", "u2", "tok-b");
      releaseDelete.resolve();
      await settled;

      const request = env.calls.find((call) => call.url.includes("/functions/v1/delete-account"));
      expect(request?.headers.Authorization).toBe("Bearer tok-1");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).not.toBeNull();
      expect(env.storage.getItem("b@b.co_nexusTheme")).toBe("light");
      expect(env.storage.getItem("nexus_pw_b@b.co")).toBe("v2:salt:hash-b");
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("dark");
    });

    it("account cleanup stays pinned to the deleted user when another account signs in during logout", async () => {
      const logoutStarted = deferred();
      const releaseLogout = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("/functions/v1/delete-account")) {
            return Promise.resolve(http({ deleted: true }));
          }
          if (call.url.includes("/auth/v1/logout")) {
            logoutStarted.resolve();
            return releaseLogout.promise.then(() => http({}));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("a@b.co_nexusTheme", "dark");
      env.storage.setItem("b@b.co_nexusTheme", "light");
      env.storage.setItem("nexus_pw_a@b.co", "v2:salt:hash-a");
      env.storage.setItem("nexus_pw_b@b.co", "v2:salt:hash-b");

      const pending = env.cloud.deleteAccount();
      await logoutStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      releaseLogout.resolve();
      await expect(pending).resolves.toEqual({ deleted: true });

      expect(env.storage.getItem("a@b.co_nexusTheme")).toBeNull();
      expect(env.storage.getItem("nexus_pw_a@b.co")).toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).not.toBeNull();
      expect(env.storage.getItem("b@b.co_nexusTheme")).toBe("light");
      expect(env.storage.getItem("nexus_pw_b@b.co")).toBe("v2:salt:hash-b");
    });

    it("account deletion cleans both owner spellings after a same-user email migration", async () => {
      const deleteStarted = deferred();
      const releaseDelete = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("/functions/v1/delete-account")) {
            deleteStarted.resolve();
            return releaseDelete.promise.then(() => http({ deleted: true }));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("nexusCurrentUser", "A@B.CO");
      env.storage.setItem("A@B.CO_nexusTheme", "dark-old");
      env.storage.setItem("nexus_pw_a@b.co", "v2:salt:hash-a");
      env.storage.setItem("nexusCloudMeta:u1", "{}");
      env.storage.setItem("nexusOwnerAlias:u1", "a@b.co");

      const pending = env.cloud.deleteAccount();
      await deleteStarted.promise;
      storeSession(env, "new@b.co", "u1", "tok-2");
      env.storage.setItem("nexusCurrentUser", "New@B.CO");
      env.storage.setItem("New@B.CO_nexusTheme", "dark-new");
      env.storage.setItem("nexus_pw_new@b.co", "v2:salt:hash-new");
      releaseDelete.resolve();
      await expect(pending).resolves.toEqual({ deleted: true });

      expect(env.storage.getItem("A@B.CO_nexusTheme")).toBeNull();
      expect(env.storage.getItem("New@B.CO_nexusTheme")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("new@b.co_nexusCloudSession")).toBeNull();
      expect(env.storage.getItem("nexus_pw_a@b.co")).toBeNull();
      expect(env.storage.getItem("nexus_pw_new@b.co")).toBeNull();
      expect(env.storage.getItem("nexusCloudMeta:u1")).toBeNull();
      expect(env.storage.getItem("nexusOwnerAlias:u1")).toBeNull();
      expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
    });

    it("account deletion aborts before REST when the session has no user id", async () => {
      const env = load({ config: CONFIG, user: "a@b.co", handler: () => passwordPayload });
      storeSession(env, "a@b.co", "u1", "tok-1");
      const raw = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
      delete raw.userId;
      env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(raw));
      env.storage.setItem("a@b.co_nexusTheme", "dark");

      await expect(env.cloud.deleteAccount()).rejects.toMatchObject({ code: "session-expired" });
      expect(env.calls.some((call) => call.url.includes("/functions/v1/delete-account"))).toBe(
        false,
      );
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("dark");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("a@b.co");
    });

    it("an invalidated response after delete dispatch is uncertain and never wipes either user", async () => {
      const deleteStarted = deferred();
      const releaseDelete = deferred();
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        fetchOverride: (call) => {
          if (call.url.includes("grant_type=password"))
            return Promise.resolve(http(passwordPayload));
          if (call.url.includes("/functions/v1/delete-account")) {
            deleteStarted.resolve();
            return releaseDelete.promise.then(() => http({ deleted: true }));
          }
          return Promise.resolve(http({}));
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      env.storage.setItem("a@b.co_nexusTheme", "dark");
      env.storage.setItem("b@b.co_nexusTheme", "light");

      const pending = env.cloud.deleteAccount();
      const settled = expect(pending).rejects.toMatchObject({ code: "delete-uncertain" });
      await deleteStarted.promise;
      storeSession(env, "b@b.co", "u2", "tok-b");
      env.storage.removeItem("nexusMfaAssuredToken"); // B henüz MFA'yı tamamlamadı; response gate kapanır
      releaseDelete.resolve();
      await settled;

      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
      expect(env.storage.getItem("b@b.co_nexusCloudSession")).not.toBeNull();
      expect(env.storage.getItem("b@b.co_nexusTheme")).toBe("light");
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("dark");
      expect(env.calls.some((call) => call.url.includes("/auth/v1/logout"))).toBe(false);
    });

    it("assurance and MFA markers stay out of backup export/import and backup is gated", () => {
      const env = load({ config: null, user: "a@b.co" });
      env.storage.setItem("nexusMfaAssuredToken", "secret-token");
      env.storage.setItem("a@b.co_nexusMfaAssuredToken", "leak");
      env.storage.setItem("a@b.co_nexusTheme", "dark");

      const backup = env.cloud.exportBackup();
      expect(backup.keys.nexusTheme).toBe("dark");
      expect(backup.keys.nexusMfaAssuredToken).toBeUndefined();
      expect(JSON.stringify(backup)).not.toContain("secret-token");
      expect(JSON.stringify(backup)).not.toContain("leak");

      env.storage.removeItem("a@b.co_nexusMfaAssuredToken");
      const imported = env.cloud.importBackup({
        app: "nexus-backup",
        version: 1,
        keys: {
          nexusMfaAssuredToken: "attacker",
          nexusMfaPending: "1",
          nexusMfaEnrolled: "1",
          nexusSessionAal: "aal2",
          nexusTheme: "light",
        },
        devices: [],
      });
      expect(imported).toMatchObject({ ok: true, keys: 1 });
      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe("secret-token");
      expect(env.storage.getItem("nexusMfaPending")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusMfaAssuredToken")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusMfaPending")).toBeNull();
      expect(env.storage.getItem("a@b.co_nexusTheme")).toBe("light");

      env.storage.setItem("nexusMfaPending", "1");
      expect(env.cloud.exportBackup()).toBeNull();
      expect(
        env.cloud.importBackup({ app: "nexus-backup", version: 1, keys: {}, devices: [] }),
      ).toMatchObject({ ok: false, code: "mfa_required" });
    });

    it("backup import strips real connector credentials but preserves non-secret device metadata", () => {
      const env = load({ config: null, user: "a@b.co" });
      const imported = env.cloud.importBackup({
        app: "nexus-backup",
        version: 1,
        keys: {},
        devices: [
          {
            name: "Camera",
            host: "http://192.168.1.50",
            protocol: "onvif",
            onvifUser: "onvif-user-secret",
            onvifPass: "onvif-pass-secret",
            tapoUser: "tapo-user-secret",
            tapoPass: "tapo-pass-secret",
            mqttUser: "mqtt-user-secret",
            mqttPass: "mqtt-pass-secret",
            hueUser: "hue-user-secret",
            tuyaKey: "tuya-key-secret",
            haToken: "ha-token-secret",
            localKey: "local-key-secret",
            apiToken: "api-token-secret",
            secret: { onvifUser: "wrapper-user-secret", onvifPass: "wrapper-pass-secret" },
            lanSecret: {
              mqttUser: "wrapper-mqtt-user-secret",
              mqttPass: "wrapper-mqtt-pass-secret",
            },
            tuyaId: "public-device-id",
            tuyaVersion: "3.4",
            tuyaMap: { switch: "1" },
            productKey: "public-product-key",
            userId: "public-user-id",
            userMetadata: { full_name: "Camera" },
            options: {
              snapshotUri: "http://192.168.1.50/snapshot.jpg",
              onvifUser: "nested-user-secret",
              onvifPass: "nested-pass-secret",
              account: { username: "account-user-secret", password: "account-pass-secret" },
              brightnessMax: 255,
            },
          },
        ],
      });

      expect(imported).toMatchObject({ ok: true, devices: 1 });
      const stored = JSON.parse(env.storage.getItem("a@b.co_nexusPairedDevices") || "[]")[0];
      expect(stored).toMatchObject({
        name: "Camera",
        host: "http://192.168.1.50",
        protocol: "onvif",
        tuyaId: "public-device-id",
        tuyaVersion: "3.4",
        tuyaMap: { switch: "1" },
        productKey: "public-product-key",
        userId: "public-user-id",
        userMetadata: { full_name: "Camera" },
        options: {
          snapshotUri: "http://192.168.1.50/snapshot.jpg",
          brightnessMax: 255,
        },
      });
      const serialized = JSON.stringify(stored);
      for (const key of [
        "onvifUser",
        "onvifPass",
        "tapoUser",
        "tapoPass",
        "mqttUser",
        "mqttPass",
        "hueUser",
        "tuyaKey",
        "haToken",
        "localKey",
        "apiToken",
        "secret",
        "lanSecret",
        "username",
        "password",
      ]) {
        expect(serialized).not.toContain(`"${key}"`);
      }
      for (const secret of [
        "onvif-user-secret",
        "onvif-pass-secret",
        "tapo-user-secret",
        "tapo-pass-secret",
        "mqtt-user-secret",
        "mqtt-pass-secret",
        "hue-user-secret",
        "tuya-key-secret",
        "ha-token-secret",
        "local-key-secret",
        "api-token-secret",
        "wrapper-user-secret",
        "wrapper-pass-secret",
        "wrapper-mqtt-user-secret",
        "wrapper-mqtt-pass-secret",
        "account-user-secret",
        "account-pass-secret",
        "nested-user-secret",
        "nested-pass-secret",
      ]) {
        expect(serialized).not.toContain(secret);
      }
    });

    it("backup export strips credentials from legacy device records", () => {
      const env = load({ config: null, user: "a@b.co" });
      env.storage.setItem(
        "a@b.co_nexusPairedDevices",
        JSON.stringify([
          {
            name: "Legacy camera",
            host: "http://legacy-url-user:legacy-url-pass@192.168.1.60/onvif/device_service",
            protocol: "onvif",
            onvifUser: "legacy-user-secret",
            onvifPass: "legacy-pass-secret",
            tapoUser: "legacy-tapo-user",
            tapoPass: "legacy-tapo-pass",
            mqttUser: "legacy-mqtt-user",
            mqttPass: "legacy-mqtt-pass",
            hueUser: "legacy-hue-user",
            tuyaKey: "legacy-tuya-key",
            haToken: "legacy-ha-token",
            options: {
              snapshotUri:
                "http://legacy-url-user:legacy-url-pass@192.168.1.60/snapshot.jpg?password=legacy-query-pass&channel=1",
              mediaUrl:
                "http://192.168.1.60/onvif/media?access_token=legacy-media-token&profile=main",
              onvifUser: "legacy-nested-user-secret",
              onvifPass: "legacy-nested-pass-secret",
            },
          },
        ]),
      );

      const backup = env.cloud.exportBackup();
      expect(backup.devices).toEqual([
        {
          name: "Legacy camera",
          host: "http://192.168.1.60/onvif/device_service",
          protocol: "onvif",
          options: {
            snapshotUri: "http://192.168.1.60/snapshot.jpg?channel=1",
            mediaUrl: "http://192.168.1.60/onvif/media?profile=main",
          },
        },
      ]);
      const serialized = JSON.stringify(backup);
      for (const secret of [
        "legacy-user-secret",
        "legacy-pass-secret",
        "legacy-tapo-user",
        "legacy-tapo-pass",
        "legacy-mqtt-user",
        "legacy-mqtt-pass",
        "legacy-hue-user",
        "legacy-tuya-key",
        "legacy-ha-token",
        "legacy-nested-user-secret",
        "legacy-nested-pass-secret",
        "legacy-url-user",
        "legacy-url-pass",
        "legacy-query-pass",
        "legacy-media-token",
      ]) {
        expect(serialized).not.toContain(secret);
      }
    });

    it("backup import sanitizes credential-bearing URLs and preserves safe query metadata", () => {
      const env = load({ config: null, user: "a@b.co" });
      const imported = env.cloud.importBackup({
        app: "nexus-backup",
        version: 1,
        keys: {},
        devices: [
          {
            name: "URL camera",
            host: "http://import-user:import-pass@192.168.1.61/onvif/device_service",
            protocol: "onvif",
            options: {
              snapshotUri:
                "http://import-user:import-pass@192.168.1.61/snapshot.jpg?pwd=import-query-pass&channel=2",
              mediaUrl:
                "http://192.168.1.61/onvif/media?access_token=import-media-token&profile=main",
              safeUri: "http://192.168.1.61/snapshot.jpg?channel=2&resolution=640",
            },
          },
        ],
      });

      expect(imported).toMatchObject({ ok: true, devices: 1 });
      const stored = JSON.parse(env.storage.getItem("a@b.co_nexusPairedDevices") || "[]")[0];
      expect(stored).toEqual({
        name: "URL camera",
        host: "http://192.168.1.61/onvif/device_service",
        protocol: "onvif",
        options: {
          snapshotUri: "http://192.168.1.61/snapshot.jpg?channel=2",
          mediaUrl: "http://192.168.1.61/onvif/media?profile=main",
          safeUri: "http://192.168.1.61/snapshot.jpg?channel=2&resolution=640",
        },
      });
      const serialized = JSON.stringify(stored);
      for (const secret of [
        "import-user",
        "import-pass",
        "import-query-pass",
        "import-media-token",
      ]) {
        expect(serialized).not.toContain(secret);
      }
    });

    it("backup import and export omit unparseable credential-bearing URL values", () => {
      const env = load({ config: null, user: "a@b.co" });
      const imported = env.cloud.importBackup({
        app: "nexus-backup",
        version: 1,
        keys: {},
        devices: [
          {
            name: "Malformed URL camera",
            host: "http://ZZuser:ZZpass@192.168.1.50:99999/x",
            protocol: "onvif",
            options: {
              snapshotUri: [
                "http://192.168.1.50:abc/snapshot?password=ZZq3&channel=3",
                "http://192.168.1.50/snapshot.jpg?channel=3",
              ],
              mediaUrl: "//ZZuser:ZZpass@192.168.1.50:99999/m?access_token=ZZq&profile=main",
            },
          },
        ],
      });

      expect(imported).toMatchObject({ ok: true, devices: 1 });
      const stored = JSON.parse(env.storage.getItem("a@b.co_nexusPairedDevices") || "[]")[0];
      expect(stored).toEqual({
        name: "Malformed URL camera",
        protocol: "onvif",
        options: { snapshotUri: ["http://192.168.1.50/snapshot.jpg?channel=3"] },
      });
      expect(JSON.stringify(stored)).not.toMatch(/ZZuser|ZZpass|ZZq3|ZZq/);

      env.storage.setItem(
        "a@b.co_nexusPairedDevices",
        JSON.stringify([
          {
            name: "Legacy malformed",
            host: "ZZuser:ZZpass@192.168.1.60:99999/x",
            protocol: "onvif",
            options: {
              mediaUrl: "http://192.168.1.60:abc/m?access_token=ZZq2&profile=main",
              snapshotUri: "http://192.168.1.60/snapshot.jpg?channel=4",
            },
          },
        ]),
      );
      const backup = env.cloud.exportBackup();
      expect(backup.devices).toEqual([
        {
          name: "Legacy malformed",
          protocol: "onvif",
          options: { snapshotUri: "http://192.168.1.60/snapshot.jpg?channel=4" },
        },
      ]);
      expect(JSON.stringify(backup)).not.toMatch(/ZZuser|ZZpass|ZZq2|ZZq/);
    });

    it("generic state sync neither applies nor uploads the assurance marker", async () => {
      const env = load({
        config: CONFIG,
        user: "a@b.co",
        handler: (call) => {
          if (call.url.includes("grant_type=password")) return passwordPayload;
          if (call.method === "GET" && call.url.includes("nexus_user_state")) {
            return {
              body: [
                {
                  key: "nexusMfaAssuredToken",
                  value: "attacker",
                  updated_at: "2026-12-28T00:00:00.000Z",
                },
              ],
            };
          }
          return { body: [] };
        },
      });
      await env.cloud.signIn("a@b.co", "parola");
      const assured = env.storage.getItem("nexusMfaAssuredToken");
      env.calls.length = 0;

      await env.cloud.syncState();

      expect(env.storage.getItem("nexusMfaAssuredToken")).toBe(assured);
      expect(env.storage.getItem("a@b.co_nexusMfaAssuredToken")).toBeNull();
      const uploads = JSON.stringify(
        env.calls
          .filter((call) => call.method === "POST" && call.url.includes("nexus_user_state"))
          .map((call) => call.body),
      );
      expect(uploads).not.toContain("attacker");
      expect(uploads).not.toContain(String(assured));
    });
  });

  it("süresi dolmuş oturum refresh_token ile yenilenir", async () => {
    const { cloud, calls } = load({
      config: CONFIG,
      user: "a@b.co",
      responders: [
        () => ({
          access_token: "tok-1",
          refresh_token: "ref-1",
          expires_in: 3600,
          user: { id: "u1", email: "a@b.co" },
        }),
        () => ({
          access_token: "tok-2",
          refresh_token: "ref-2",
          expires_in: 3600,
          user: { id: "u1", email: "a@b.co" },
        }),
        // Assured refresh yeni token için faktör/AAL sonucunu yeniden kanıtlar.
        () => ({ body: { id: "u1", factors: [] } }),
      ],
    });
    await cloud.signIn("a@b.co", "parola");
    // Oturumu geçmişe al: yenileme tetiklenmeli.
    const stored = JSON.parse(
      (globalThis as any).localStorage.getItem("a@b.co_nexusCloudSession") || "{}",
    );
    stored.expiresAt = Date.now() - 1000;
    (globalThis as any).localStorage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stored));

    const refreshed = await cloud.session();
    expect(refreshed.accessToken).toBe("tok-2");
    expect(calls[1].url).toContain("grant_type=refresh_token");
  });

  it("çıkış oturumu siler ve sunucuya bildirir", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      responders: [
        () => ({
          access_token: "tok-1",
          refresh_token: "ref-1",
          expires_in: 3600,
          user: { id: "u1" },
        }),
        () => ({}),
      ],
    });
    await cloud.signIn("a@b.co", "parola");
    await cloud.signOut();
    expect(storage.getItem("a@b.co_nexusCloudSession")).toBe(null);
  });

  it("çıkış web JSON token'ını ham değerle nexus_push_tokens tablosundan bir kez siler", async () => {
    const backend = fakeBackend();
    const token = "web:TOKEN/+=?";
    const { cloud, calls, storage, win } = await freshDevice(backend, {
      nexusPushToken: JSON.stringify({ token, at: 123 }),
    });
    storage.setItem("b@b.co_nexusPushToken", JSON.stringify({ token: "B-TOKEN", at: 456 }));
    const householdSignOut = vi.fn();
    win.nexusHouseholdCloud = { onSignOut: householdSignOut };

    await cloud.signOut();

    const deletes = calls.filter(
      (call) => call.url.includes("/rest/v1/nexus_push_tokens") && call.method === "DELETE",
    );
    expect(deletes).toHaveLength(1);
    expect(deletes[0].url).toContain("token=eq." + encodeURIComponent(token));
    expect(deletes[0].url).not.toContain(encodeURIComponent("{"));
    expect(calls.some((call) => call.url.includes("/rest/v1/push_tokens"))).toBe(false);
    expect(householdSignOut).not.toHaveBeenCalled();
    expect(storage.getItem("a@b.co_nexusPushToken")).toBeNull();
    expect(storage.getItem("b@b.co_nexusPushToken")).toBe(
      JSON.stringify({ token: "B-TOKEN", at: 456 }),
    );
    expect(storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
    const logoutIndex = calls.findIndex((call) => call.url.includes("/auth/v1/logout"));
    expect(calls.indexOf(deletes[0])).toBeLessThan(logoutIndex);
  });

  it("çıkış Android raw token'ını yalnız push_tokens tablosundan bir kez siler", async () => {
    const backend = fakeBackend();
    const token = "android:RAW/+=?";
    const { cloud, calls, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      native: true,
      platform: "android",
      handler: backend.handler,
    });
    await cloud.signIn("a@b.co", "parola-123");
    storage.setItem("a@b.co_nexusPushToken", token);

    await cloud.signOut();

    const deletes = calls.filter(
      (call) => call.url.includes("/rest/v1/push_tokens") && call.method === "DELETE",
    );
    expect(deletes).toHaveLength(1);
    expect(deletes[0].url).toContain("token=eq." + encodeURIComponent(token));
    expect(calls.some((call) => call.url.includes("/rest/v1/nexus_push_tokens"))).toBe(false);
    expect(storage.getItem("a@b.co_nexusPushToken")).toBeNull();
    expect(storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
  });

  it("bulut kapalıyken çıkış ağ çağrısı yapmadan kullanıcı önekli token'ı temizler", async () => {
    const { cloud, calls, storage } = load({ config: null, user: "a@b.co" });
    storage.setItem(
      "a@b.co_nexusCloudSession",
      JSON.stringify({
        accessToken: "AT",
        refreshToken: "RT",
        expiresAt: Date.now() + 60000,
        userId: "u1",
        email: "a@b.co",
      }),
    );
    storage.setItem("a@b.co_nexusPushToken", JSON.stringify({ token: "OFFLINE-TOKEN", at: 123 }));

    await cloud.signOut();

    expect(calls).toEqual([]);
    expect(storage.getItem("a@b.co_nexusPushToken")).toBeNull();
    expect(storage.getItem("a@b.co_nexusCloudSession")).toBeNull();
  });
});

describe("cihaz senkronu ve çevrimdışı dayanıklılık", () => {
  it("push: diziyi merge-duplicates tercihiyle ve Authorization başlığıyla gönderir", async () => {
    const { cloud, calls } = load({
      config: CONFIG,
      user: "a@b.co",
      responders: [
        () => ({
          access_token: "tok-1",
          refresh_token: "ref-1",
          expires_in: 3600,
          user: { id: "u1", email: "a@b.co" },
        }),
        () => ({}),
      ],
    });
    await cloud.signIn("a@b.co", "parola");
    const result = await cloud.pushDevices([{ id: "d1", name: "Priz", caps: ["switch"] }]);
    expect(result.pushed).toBe(1);
    const pushCall = calls.find((c) => c.url.includes("/rest/v1/nexus_devices"));
    expect(pushCall!.method).toBe("POST");
    expect(pushCall!.headers.Prefer).toBe("resolution=merge-duplicates");
    expect(pushCall!.headers.Authorization).toBe("Bearer tok-1");
    expect(Array.isArray(JSON.parse(String(pushCall!.body)))).toBe(true);
  });

  it("ağ hatasında kuyruğa yazar, flushQueue yeniden dener", async () => {
    const { cloud, win, calls } = load({
      config: CONFIG,
      user: "a@b.co",
      responders: [
        () => ({
          access_token: "tok-1",
          refresh_token: "ref-1",
          expires_in: 3600,
          user: { id: "u1", email: "a@b.co" },
        }),
        () => ({ status: 503, body: { message: "gecici hata" } }),
        () => [],
        () => ({}),
      ],
    });
    // Kuyrugun gercekten gonderecegi bir cihaz olsun.
    (win as any).nexusSetItem("nexusPairedDevices", JSON.stringify([{ id: "d1", name: "Priz" }]));
    await cloud.signIn("a@b.co", "parola");
    await expect(cloud.pushDevices([{ id: "d1", name: "Priz" }])).rejects.toBeTruthy();
    const queued = JSON.parse((globalThis as any).localStorage.getItem("nexusCloudPendingOps"));
    expect(queued[0].kind).toBe("push");
    const flushed = await cloud.flushQueue();
    expect(flushed.flushed).toBe(1);
    expect((globalThis as any).localStorage.getItem("nexusCloudPendingOps")).toBe(null);
    // Flush sirasinda once cekme (select) sonra yazma (POST) yapilmali.
    expect(calls.some((c) => c.url.includes("/rest/v1/nexus_devices?select"))).toBe(true);
    expect(
      calls.filter((c) => c.url.endsWith("/rest/v1/nexus_devices") && c.method === "POST").length,
    ).toBe(2);
  });

  it("syncNow yerel listeyi buluttan gelenle birleştirip geri yazar", async () => {
    const { cloud, win, calls } = load({
      config: CONFIG,
      user: "a@b.co",
      responders: [
        () => ({
          access_token: "tok-1",
          refresh_token: "ref-1",
          expires_in: 3600,
          user: { id: "u1", email: "a@b.co" },
        }),
        () => [
          {
            device_id: "d1",
            name: "Bulut Priz",
            room: "Salon",
            protocol: "shelly",
            caps: ["switch"],
            img: "",
            host: "",
            state: {},
            updated_at: "2026-09-25T10:00:00.000Z",
          },
        ],
        () => ({}),
      ],
    });
    (win as any).nexusSetItem(
      "nexusPairedDevices",
      JSON.stringify([{ id: "d2", name: "Yerel Ampul" }]),
    );
    await cloud.signIn("a@b.co", "parola");
    const summary = await cloud.syncNow();
    expect(summary.count).toBe(2);
    const stored = JSON.parse((win as any).nexusGetItem("nexusPairedDevices"));
    expect(stored.map((d: { id: string }) => d.id).sort()).toEqual(["d1", "d2"]);
    expect(calls.some((c) => c.url.includes("/rest/v1/nexus_devices?select"))).toBe(true);
  });
});

/** Bellekte çalışan sahte Supabase: auth + nexus_devices + nexus_user_state. */
function fakeBackend() {
  const db = new Map<string, { value: string; updated_at: string }>();
  const log: Call[] = [];
  // E-posta değişikliği testleri sunucunun yeni adresi bildirmesini sağlar.
  let userEmail = "a@b.co";
  const handler = (call: Call) => {
    log.push(call);
    const u = new URL(call.url);
    if (u.pathname === "/auth/v1/token") {
      const body = JSON.parse(String(call.body || "{}"));
      const email = body.email || userEmail;
      return {
        access_token: "tok-" + log.length,
        refresh_token: "ref",
        expires_in: 3600,
        user: { id: "u1", email, user_metadata: { name: "Ayşe" } },
      };
    }
    if (u.pathname === "/auth/v1/user") return { id: "u1" };
    if (u.pathname === "/rest/v1/nexus_devices") return call.method === "GET" ? [] : {};
    if (u.pathname === "/rest/v1/nexus_user_state") {
      if (call.method === "GET") return [...db].map(([key, row]) => ({ key, ...row }));
      if (call.method === "POST") {
        for (const row of JSON.parse(String(call.body)))
          db.set(row.key, { value: row.value, updated_at: row.updated_at });
        return {};
      }
      if (call.method === "DELETE") {
        const keys = [...(u.searchParams.get("key") || "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
        keys.forEach((k) => db.delete(k));
        return {};
      }
    }
    return {};
  };
  const stateCalls = (method: string) =>
    log.filter((c) => c.url.includes("/rest/v1/nexus_user_state") && c.method === method);
  return {
    db,
    log,
    handler,
    stateCalls,
    setEmail: (email: string) => {
      userEmail = email;
    },
  };
}

async function freshDevice(
  backend: ReturnType<typeof fakeBackend>,
  prefill: Record<string, string> = {},
) {
  const env = load({ config: CONFIG, user: "a@b.co", handler: backend.handler });
  for (const [k, v] of Object.entries(prefill)) env.storage.setItem("a@b.co_" + k, v);
  await env.cloud.signIn("a@b.co", "parola-123");
  return env;
}

describe("hesap durumu senkronu (profil, ayarlar, sahneler ...)", () => {
  it("yeni cihazda hesaptaki veriler geri yüklenir (kaldığı yerden devam)", async () => {
    const backend = fakeBackend();
    const iso = "2026-10-20T10:00:00.000Z";
    backend.db.set("nexusUserName", { value: "Ayşe", updated_at: iso });
    backend.db.set("nexusDarkMode", { value: "true", updated_at: iso });
    backend.db.set("nexusHousehold", { value: JSON.stringify([{ n: "Mehmet" }]), updated_at: iso });
    const { cloud, storage } = await freshDevice(backend);
    const result = await cloud.syncState();
    expect(result.pulled).toBe(3);
    expect(storage.getItem("a@b.co_nexusUserName")).toBe("Ayşe");
    expect(storage.getItem("a@b.co_nexusDarkMode")).toBe("true");
    expect(JSON.parse(storage.getItem("a@b.co_nexusHousehold") || "[]")[0].n).toBe("Mehmet");
  });

  it("belirsiz underscore remote satırını yazmaz veya silmez; colon quiet-key normal senkron olur", async () => {
    const backend = fakeBackend();
    const iso = "2026-12-28T00:00:00.000Z";
    backend.db.set("nexusNotif_quietEnabled", { value: "true", updated_at: iso });
    backend.db.set("nexusInstantNotif:quietEnabled", { value: "true", updated_at: iso });
    const { cloud, storage } = await freshDevice(backend);

    const result = await cloud.syncState();

    expect(result.pulled).toBe(1);
    expect(storage.getItem("a@b.co_nexusNotif_quietEnabled")).toBeNull();
    expect(storage.getItem("a@b.co_nexusInstantNotif:quietEnabled")).toBe("true");
    expect(backend.db.has("nexusNotif_quietEnabled")).toBe(true);
    expect(backend.stateCalls("DELETE")).toHaveLength(0);
    expect(storage.getItem("nexusMfaPending")).toBeNull();
  });

  it("legacy yerel underscore anahtarı strict sync ve export dışında fail-closed kalır", async () => {
    const backend = fakeBackend();
    const { cloud, storage } = await freshDevice(backend, { nexusNotif_quietEnabled: "true" });

    const exported = cloud.exportBackup();
    expect(exported.keys).not.toHaveProperty("nexusNotif_quietEnabled");
    await expect(cloud.syncState()).rejects.toMatchObject({ code: "mfa_required" });
    expect(storage.getItem("nexusMfaPending")).toBe("1");
    expect(storage.getItem("a@b.co_nexusNotif_quietEnabled")).toBe("true");
    expect(backend.stateCalls("POST")).toHaveLength(0);
    expect(backend.stateCalls("DELETE")).toHaveLength(0);
  });

  it("reverse owner parse remote row cannot create local state or remote writes", async () => {
    const owner = "a@b.co_nexusnotif";
    const full = "a@b.co_nexusnotif_quietEnabled";
    const backend = fakeBackend();
    backend.db.set("quietEnabled", { value: "REMOTE-ATTACK", updated_at: "2026-12-29T00:00:00Z" });
    const env = load({ config: CONFIG, user: owner, handler: backend.handler });
    await env.cloud.signIn(owner, "parola-123");

    const result = await env.cloud.syncState();

    expect(result.pulled).toBe(0);
    expect(env.storage.getItem(full)).toBeNull();
    expect(backend.stateCalls("POST")).toHaveLength(0);
    expect(backend.stateCalls("DELETE")).toHaveLength(0);
    expect(env.storage.getItem("nexusMfaPending")).toBeNull();
  });

  it("reverse owner local quarantine state_quarantined der ama MFA lockout ve remote yazma üretmez", async () => {
    const owner = "a@b.co_nexusnotif";
    const full = "a@b.co_nexusnotif_quietEnabled";
    const backend = fakeBackend();
    const env = load({ config: CONFIG, user: owner, handler: backend.handler });
    await env.cloud.signIn(owner, "parola-123");
    env.storage.setItem(full, "LOCAL-KEEP");
    const assured = env.storage.getItem("nexusMfaAssuredToken");

    await expect(env.cloud.syncState()).rejects.toMatchObject({ code: "state_quarantined" });

    expect(env.storage.getItem(full)).toBe("LOCAL-KEEP");
    expect(env.storage.getItem("nexusMfaPending")).toBeNull();
    expect(env.storage.getItem("nexusMfaAssuredToken")).toBe(assured);
    expect(backend.stateCalls("POST")).toHaveLength(0);
    expect(backend.stateCalls("DELETE")).toHaveLength(0);
  });

  it("oturum, şifre ve kurtarma bilgileri ile cihaz listesi bu tabloya HİÇ gönderilmez", async () => {
    const backend = fakeBackend();
    const { cloud } = await freshDevice(backend, {
      nexusUserName: "Ayşe",
      nexusUserPassword: "SIR",
      nexusLastRecoveryValue: "a@b.co",
      nexusLastRecoveryMethod: "email",
      nexusPairedDevices: "[]",
      nexusPushToken: JSON.stringify({ token: "PUSH-SECRET", at: 123 }),
    });
    await cloud.syncState();
    expect([...backend.db.keys()]).toEqual(["nexusUserName"]);
    const sent = JSON.stringify(backend.stateCalls("POST").map((c) => c.body));
    expect(sent).not.toContain("SIR");
    expect(sent).not.toContain("PUSH-SECRET");
    expect(sent).not.toContain("tok-");
  });

  it("eski sürümün generic tabloya sızdırdığı push token satırını siler ve yerelde uygulamaz", async () => {
    const backend = fakeBackend();
    const local = JSON.stringify({ token: "LOCAL-TOKEN", at: 123 });
    backend.db.set("nexusPushToken", {
      value: JSON.stringify({ token: "REMOTE-TOKEN", at: 456 }),
      updated_at: "2026-10-20T10:00:00.000Z",
    });
    const { cloud, storage } = await freshDevice(backend, { nexusPushToken: local });

    const result = await cloud.syncState();

    expect(backend.db.has("nexusPushToken")).toBe(false);
    expect(storage.getItem("a@b.co_nexusPushToken")).toBe(local);
    expect(result.removed).toBe(1);
    expect(result.pulled).toBe(0);
  });

  it("cihaza özel aralık ve sunucu üyelik alanları iki yönde de eşitlenmez", async () => {
    const backend = fakeBackend();
    const keys = ["nexusDensity", "nexusPlusMember", "nexusPlusInterval", "nexusPlusPastDue"];
    const local = Object.fromEntries(keys.map((key) => [key, "local"]));
    const { cloud, storage } = await freshDevice(backend, local);
    await cloud.syncState();
    for (const key of keys) {
      expect(backend.db.has(key)).toBe(false);
      backend.db.set(key, { value: "remote", updated_at: new Date().toISOString() });
    }
    await cloud.syncState();
    for (const key of keys) expect(storage.getItem("a@b.co_" + key)).toBe("local");
  });

  it("değişmeyen veri tekrar gönderilmez; yalnızca değişen anahtar gider", async () => {
    const backend = fakeBackend();
    const { cloud, storage } = await freshDevice(backend, {
      nexusTempUnit: "C",
      nexusDarkMode: "false",
    });
    await cloud.syncState();
    expect(backend.stateCalls("POST").length).toBe(1);
    await cloud.syncState();
    expect(backend.stateCalls("POST").length).toBe(1); // ikinci turda yeni yazma yok
    storage.setItem("a@b.co_nexusTempUnit", "F");
    const result = await cloud.syncState();
    expect(result.pushed).toBe(1);
    expect(backend.db.get("nexusTempUnit")!.value).toBe("F");
    expect(backend.db.get("nexusDarkMode")!.value).toBe("false");
  });

  it("bu cihazda ilk senkronda çakışma olursa hesaptaki veri kazanır", async () => {
    const backend = fakeBackend();
    backend.db.set("nexusDarkMode", { value: "true", updated_at: "2026-10-20T10:00:00.000Z" });
    const { cloud, storage } = await freshDevice(backend, { nexusDarkMode: "false" });
    await cloud.syncState();
    expect(storage.getItem("a@b.co_nexusDarkMode")).toBe("true");
  });

  it("başka cihazdaki değişiklik çekilir", async () => {
    const backend = fakeBackend();
    const { cloud, storage } = await freshDevice(backend, { nexusTempUnit: "C" });
    await cloud.syncState();
    backend.db.set("nexusTempUnit", { value: "F", updated_at: "2099-01-01T00:00:00.000Z" });
    const result = await cloud.syncState();
    expect(result.pulled).toBe(1);
    expect(storage.getItem("a@b.co_nexusTempUnit")).toBe("F");
  });

  it("yerelde silinen kayıt hesaptan da silinir; uzaktan silinen yerelden de kalkar", async () => {
    const backend = fakeBackend();
    const { cloud, storage } = await freshDevice(backend, { nexusA: "1", nexusB: "2" });
    await cloud.syncState();
    storage.removeItem("a@b.co_nexusA");
    await cloud.syncState();
    expect(backend.db.has("nexusA")).toBe(false);
    expect(backend.stateCalls("DELETE").length).toBe(1);
    backend.db.delete("nexusB");
    const result = await cloud.syncState();
    expect(result.removed).toBe(1);
    expect(storage.getItem("a@b.co_nexusB")).toBe(null);
  });

  it("tam döngü: A cihazı yazar, B cihazı (temiz kurulum) giriş yapınca aynısını görür", async () => {
    const backend = fakeBackend();
    const a = await freshDevice(backend, {
      nexusUserName: "Ayşe",
      nexusSelectedTapToRunCards: JSON.stringify(["x", "y"]),
      nexusHouseholdName: "Yılmaz Ailesi",
    });
    await a.cloud.syncAll();
    const b = await freshDevice(backend);
    const result = await b.cloud.syncState();
    expect(result.pulled).toBe(3);
    expect(b.storage.getItem("a@b.co_nexusHouseholdName")).toBe("Yılmaz Ailesi");
    expect(JSON.parse(b.storage.getItem("a@b.co_nexusSelectedTapToRunCards") || "[]")).toEqual([
      "x",
      "y",
    ]);
  });

  it("bulut kapalıyken ağ çağrısı yapmaz", async () => {
    const { cloud, calls } = load({ config: null, user: "a@b.co" });
    const result = await cloud.syncState();
    expect(result.pulled).toBe(0);
    expect(calls).toEqual([]);
  });
});

describe("hesap akışları (kayıt, şifre sıfırlama, şifre değiştirme)", () => {
  it("oturum, aktif kullanıcı henüz ayarlanmamış olsa da sahibinin e-postasıyla saklanır", async () => {
    const backend = fakeBackend();
    const { cloud, storage } = load({ config: CONFIG, handler: backend.handler });
    await cloud.signIn("a@b.co", "parola-123");
    expect(storage.getItem("a@b.co_nexusCloudSession")).toBeTruthy();
    expect(storage.getItem("guest_nexusCloudSession")).toBe(null);
  });

  it("kayıt: e-posta doğrulaması açıksa oturum açılmaz, doğrulama site köküne döner", async () => {
    const { cloud, calls } = load({
      config: CONFIG,
      handler: () => ({ id: "u2", email: "yeni@b.co" }),
    });
    const result = await cloud.signUp("yeni@b.co", "parola-123", "Ayşe");
    expect(result.needsConfirmation).toBe(true);
    expect(result.session).toBe(null);
    expect(calls[0].url).toContain("/auth/v1/signup?redirect_to=");
    const target = decodeURIComponent(calls[0].url);
    expect(target).toContain("https://nexus-smarthome.pages.dev/");
    // Site kökü hash'i işler; ayrı bir HTML sayfasına dönülmez (canlıda 404'tü).
    expect(target).not.toContain(".html");
    expect(JSON.parse(String(calls[0].body)).data).toEqual({ name: "Ayşe", lang: "tr" });
  });

  it("kayıt, İngilizce arayüzde mektup dilini en olarak yazar", async () => {
    const { cloud, calls, win } = load({
      config: CONFIG,
      handler: () => ({ id: "u2", email: "yeni@b.co" }),
    });
    win.nexusLang = "en";
    await cloud.signUp("yeni@b.co", "parola-123", "Ada");
    expect(JSON.parse(String(calls[0].body)).data.lang).toBe("en");
  });

  it("şifre sıfırlama gerçekten Supabase'e istek gönderir ve site köküne döner", async () => {
    const { cloud, calls } = load({ config: CONFIG, handler: () => ({}) });
    await cloud.recover("a@b.co");
    expect(calls[0].url).toContain("/auth/v1/recover?redirect_to=");
    const target = decodeURIComponent(calls[0].url);
    expect(target).toContain("https://nexus-smarthome.pages.dev/");
    // Eski /nexus-forgot-password.html canlıda 404'tü; kök #type=recovery'yi işler.
    expect(target).not.toContain(".html");
    expect(JSON.parse(String(calls[0].body))).toEqual({ email: "a@b.co" });
  });

  it("sıfırlama bağlantısındaki belirteçle yeni şifre PUT /auth/v1/user ile yazılır", async () => {
    const { cloud, calls } = load({ config: CONFIG, handler: () => ({}) });
    await cloud.setPasswordWithToken("recovery-token", "yeni-sifre-1");
    expect(calls[0].method).toBe("PUT");
    expect(calls[0].url).toContain("/auth/v1/user");
    expect(calls[0].headers.Authorization).toBe("Bearer recovery-token");
    expect(JSON.parse(String(calls[0].body))).toEqual({ password: "yeni-sifre-1" });
  });

  it("şifre değiştirme: önce mevcut şifre doğrulanır, sonra yenisi yazılır", async () => {
    const backend = fakeBackend();
    const { cloud, calls } = await freshDevice(backend);
    const before = calls.length;
    await cloud.changePassword("parola-123", "yeni-sifre-9");
    const sent = calls.slice(before);
    expect(sent[0].url).toContain("grant_type=password");
    expect(JSON.parse(String(sent[0].body)).password).toBe("parola-123");
    // Yeni parola token'ı eski assurance'ı devralmaz; hassas PUT öncesi faktör sonucu kanıtlanır.
    expect(sent[1].method).toBe("GET");
    expect(sent[1].url).toContain("/auth/v1/user");
    expect(sent[2].method).toBe("PUT");
    expect(JSON.parse(String(sent[2].body)).password).toBe("yeni-sifre-9");
    expect(sent[2].headers.Authorization).toMatch(/^Bearer tok-/);
  });

  it("e-posta değiştirme: yeni adres tek PUT /auth/v1/user isteğiyle gönderilir, şifre istenmez", async () => {
    const backend = fakeBackend();
    const { cloud, calls } = await freshDevice(backend);
    const before = calls.length;
    await cloud.changeEmail("yeni@b.co");
    const sent = calls.slice(before);
    expect(sent.length).toBe(1);
    expect(sent[0].method).toBe("PUT");
    expect(sent[0].url).toContain("/auth/v1/user");
    expect(JSON.parse(String(sent[0].body))).toEqual({ email: "yeni@b.co" });
    expect(sent[0].headers.Authorization).toMatch(/^Bearer tok-/);
  });

  it("e-posta değiştirme: sunucunun hata kodu (email_exists / same_email) arayüze taşınır", async () => {
    for (const [code, msg] of [
      ["email_exists", "A user with this email address has already been registered"],
      ["same_email", "New email address should be different from the current one."],
    ]) {
      const backend = fakeBackend();
      const orig = backend.handler;
      backend.handler = ((call: Call) =>
        call.method === "PUT" && new URL(call.url).pathname === "/auth/v1/user"
          ? { status: 422, body: { error_code: code, msg } }
          : orig(call)) as typeof backend.handler;
      const { cloud } = await freshDevice(backend);
      await expect(cloud.changeEmail("baska@b.co")).rejects.toMatchObject({
        code,
        status: 422,
        message: msg,
      });
    }
  });

  it("e-posta değiştirme oturum yoksa istek göndermeden reddedilir", async () => {
    const { cloud, calls } = load({ config: CONFIG, handler: () => ({}) });
    await expect(cloud.changeEmail("yeni@b.co")).rejects.toThrow("oturum yok");
    expect(calls).toEqual([]);
  });

  it("e-posta onaylanıp yeni adresle giriş yapılınca yerel durum taşınır, buluttaki kayıtlar SİLİNMEZ", async () => {
    const backend = fakeBackend();
    const env = load({ config: CONFIG, user: "a@b.co", handler: backend.handler });
    env.storage.setItem("a@b.co_nexusDarkMode", "true");
    await env.cloud.signIn("a@b.co", "parola-123");
    await env.cloud.syncState(); // durum + meta + alias eski adresle yazılır
    expect([...backend.db.keys()]).toEqual(["nexusDarkMode"]);

    // Aynı cihaz: kullanıcı doğrulama bağlantısını onaylayıp yeni adresle giriş yaptı.
    env.storage.setItem("nexusCurrentUser", "yeni@b.co");
    await env.cloud.signIn("yeni@b.co", "parola-123");
    const result = await env.cloud.syncState();

    expect(result.removed).toBe(0);
    expect(backend.stateCalls("DELETE").length).toBe(0);
    expect([...backend.db.keys()]).toEqual(["nexusDarkMode"]); // buluttaki kayıt duruyor
    expect(env.storage.getItem("yeni@b.co_nexusDarkMode")).toBe("true"); // yeni öneke taşındı
    expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBeNull();
  });

  it("belirteç yenilenince sunucunun bildirdiği yeni adres etkinleşir ve yerel durum taşınır", async () => {
    const backend = fakeBackend();
    const env = load({ config: CONFIG, user: "a@b.co", handler: backend.handler });
    env.storage.setItem("a@b.co_nexusDarkMode", "true");
    await env.cloud.signIn("a@b.co", "parola-123");
    await env.cloud.syncState();

    // E-posta değişikliği onaylandı; bu cihazda oturum hâlâ eski adreste. Belirtecin
    // süresi dolarsa yenileme yanıtında sunucu yeni adresi bildirir.
    backend.setEmail("yeni@b.co");
    const stale = JSON.parse(env.storage.getItem("a@b.co_nexusCloudSession") || "{}");
    stale.expiresAt = 0;
    env.storage.setItem("a@b.co_nexusCloudSession", JSON.stringify(stale));

    const result = await env.cloud.syncState();

    expect(result.removed).toBe(0);
    expect(backend.stateCalls("DELETE").length).toBe(0);
    expect(env.storage.getItem("nexusCurrentUser")).toBe("yeni@b.co");
    expect(env.storage.getItem("yeni@b.co_nexusDarkMode")).toBe("true");
    expect(env.storage.getItem("a@b.co_nexusDarkMode")).toBeNull();
  });

  it("Google girişi masaüstü/web dışında eklenti yoksa sunulmaz", () => {
    const { cloud } = load({ config: CONFIG });
    expect(cloud.googleAvailable()).toBe(false);
  });

  it("mobil uygulamada Google, sistem tarayıcısında açılır ve site aktarımına döner", () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const { cloud } = load({
      config: CONFIG,
      native: true,
      plugins: {
        Browser: { open },
        App: { addListener: vi.fn(), getLaunchUrl: vi.fn().mockResolvedValue(null) },
      },
    });
    expect(cloud.googleAvailable()).toBe(true);
    cloud.signInWithGoogle();
    expect(open).toHaveBeenCalledTimes(1);
    const auth = new URL(String(open.mock.calls[0][0].url));
    expect(auth.hostname).toBe("example.supabase.co");
    expect(auth.pathname).toBe("/auth/v1/authorize");
    expect(auth.searchParams.get("provider")).toBe("google");
    // Supabase yalnız site alan adına dönüşe izin verir; doğrudan özel şema kullanılmaz.
    const back = new URL(String(auth.searchParams.get("redirect_to")));
    expect(back.origin + back.pathname).toBe("https://nexus-smarthome.pages.dev/app-auth.html");
    expect(back.searchParams.get("nx_state")).toBeTruthy();
  });

  it("mobil uygulamada Browser eklentisi yoksa düğme gösterilmez", () => {
    const { cloud } = load({
      config: CONFIG,
      native: true,
      plugins: {
        App: { addListener: vi.fn(), getLaunchUrl: vi.fn().mockResolvedValue(null) },
      },
    });
    expect(cloud.googleAvailable()).toBe(false);
  });

  it("nexus://auth dönüşü belirteçleri giriş ekranına aktarır ve tarayıcıyı kapatır", () => {
    const listeners: Record<string, (event: { url: string }) => void> = {};
    const replace = vi.fn();
    const close = vi.fn().mockResolvedValue(undefined);
    (globalThis as Record<string, unknown>).location = { replace, pathname: "/index.html" };
    try {
      load({
        config: CONFIG,
        native: true,
        plugins: {
          Browser: { open: vi.fn(), close },
          App: {
            addListener: (name: string, fn: (event: { url: string }) => void) => {
              listeners[name] = fn;
              return Promise.resolve();
            },
            getLaunchUrl: vi.fn().mockResolvedValue(null),
          },
        },
      });
      listeners.appUrlOpen({ url: "nexus://auth#access_token=tok&refresh_token=ref" });
      expect(close).toHaveBeenCalledTimes(1);
      expect(replace).toHaveBeenCalledWith(
        "nexus-login.html?oauth=1#access_token=tok&refresh_token=ref",
      );
    } finally {
      delete (globalThis as Record<string, unknown>).location;
    }
  });

  it("hashError açıkça verilen OAuth hata parçasını okur", () => {
    const { cloud } = load({ config: CONFIG });
    expect(cloud.hashError("#error=access_denied&error_description=User+cancelled")).toBe(
      "User cancelled",
    );
    expect(cloud.hashError("?error=server_error")).toBe("server_error");
    expect(cloud.hashError("access_token=tok&expires_in=3600")).toBe("");
  });

  it("masaüstü uygulamasında Google girişi nexusDesktop.googleLogin ile açılır", () => {
    const googleLogin = vi.fn();
    const storage = makeStorage();
    const win: Record<string, unknown> = {
      localStorage: storage,
      NEXUS_CLOUD: CONFIG,
      nexusDesktop: { isDesktopApp: true, googleLogin },
    };
    (globalThis as Record<string, unknown>).localStorage = storage;
    new Function("window", "fetch", CLOUD_SYNC)(win, vi.fn());
    const cloud = (win as { nexusCloud: any }).nexusCloud;
    expect(cloud.googleAvailable()).toBe(true);
    cloud.signInWithGoogle();
    expect(googleLogin).toHaveBeenCalledTimes(1);
    const auth = new URL(String(googleLogin.mock.calls[0][0]));
    expect(auth.hostname).toBe("example.supabase.co");
    expect(auth.pathname).toBe("/auth/v1/authorize");
    expect(auth.searchParams.get("provider")).toBe("google");
  });

  it("Siri kestirmesi: nexus://run/<kimlik> senaryoyu ana ekranda çalıştırmaya yönlendirir", () => {
    const listeners: Record<string, (event: { url: string }) => void> = {};
    const replace = vi.fn();
    (globalThis as Record<string, unknown>).location = { replace, pathname: "/index.html" };
    try {
      load({
        config: CONFIG,
        native: true,
        plugins: {
          App: {
            addListener: (name: string, fn: (event: { url: string }) => void) => {
              listeners[name] = fn;
              return Promise.resolve();
            },
            getLaunchUrl: vi.fn().mockResolvedValue(null),
          },
        },
      });
      listeners.appUrlOpen({ url: "nexus://run/custom-1730000000000" });
      expect(replace).toHaveBeenCalledWith("nexus-home.html?run=custom-1730000000000");
      // Uygulama açıkken aynı kestirme tekrar çalıştırılabilir
      listeners.appUrlOpen({ url: "nexus://run/custom-1730000000000" });
      expect(replace).toHaveBeenCalledTimes(2);
      // Geçersiz kimlik yönlendirilmez
      listeners.appUrlOpen({ url: "nexus://run/../nexus-login.html" });
      expect(replace).toHaveBeenCalledTimes(2);
    } finally {
      delete (globalThis as Record<string, unknown>).location;
    }
  });
});

describe("OAuth state ve bearer bağlama", () => {
  it("Google girişi kriptografik state üretir ve redirect_to içine bağlar", () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const env = load({
      config: CONFIG,
      native: true,
      plugins: {
        Browser: { open },
        App: { addListener: vi.fn(), getLaunchUrl: vi.fn().mockResolvedValue(null) },
      },
    });

    env.cloud.signInWithGoogle();

    expect(open).toHaveBeenCalledTimes(1);
    const auth = new URL(String(open.mock.calls[0][0].url));
    const back = new URL(String(auth.searchParams.get("redirect_to")));
    const state = back.searchParams.get("nx_state") || "";
    expect(state).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(JSON.parse(env.storage.getItem("nexusOAuthState") || "{}")).toMatchObject({
      value: state,
    });
  });

  it("state olmadan provider callback oturum yazmaz ve ağ çağrısı yapmaz", async () => {
    const env = load({ config: CONFIG });

    await expect(env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1")))).rejects.toMatchObject({
      code: "oauth_state_invalid",
    });
    expect(env.calls).toHaveLength(0);
    expect(env.storage.getItem("nexusCloudSession")).toBeNull();
  });

  it("yanlış state reddedilir ve saklanan state tek kullanımlık olarak tüketilir", async () => {
    const env = load({ config: CONFIG });
    seedOAuthState(env.storage, "state-1");

    await expect(
      env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), "state-2")),
    ).rejects.toMatchObject({ code: "oauth_state_invalid" });
    expect(env.calls).toHaveLength(0);
    expect(env.storage.getItem("nexusOAuthState")).toBeNull();
    expect(env.storage.getItem("nexusCloudSession")).toBeNull();
  });

  it.each(["", "+12025550123", null])(
    "Google girişinde GoTrue profil telefonu (%s) faktör listesi değildir",
    async (phone) => {
      const env = load({
        config: CONFIG,
        assure: false,
        handler: () => ({ id: "u1", email: "a@b.co", phone, user_metadata: {} }),
      });
      seedOAuthState(env.storage, "state-1");
      const session = await env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), "state-1"));
      await expect(env.cloud.needsSecondFactor()).resolves.toBe(false);
      expect(env.storage.getItem("nexusMfaPending")).toBeNull();
      expect(() => env.cloud.assertMfaClear(session)).not.toThrow();
    },
  );

  it("Google girişinde profil telefonu boş olsa da doğrulanmış TOTP zorunludur", async () => {
    const env = load({
      config: CONFIG,
      assure: false,
      handler: () => ({
        id: "u1",
        email: "a@b.co",
        phone: "",
        factors: [{ id: "totp-1", factor_type: "totp", status: "verified" }],
      }),
    });
    seedOAuthState(env.storage, "state-1");
    await env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), "state-1"));
    await expect(env.cloud.needsSecondFactor()).resolves.toBe(true);
    expect(env.storage.getItem("nexusMfaPending")).toBe("1");
  });

  it("geçerli state bir kez çalışır; replay reddedilir", async () => {
    const env = load({
      config: CONFIG,
      handler: () => ({ id: "u1", email: "a@b.co", user_metadata: {} }),
    });
    seedOAuthState(env.storage, "state-1");
    const callback = oauthHash(oauthJwt("u1"), "state-1");

    await expect(env.cloud.completeOAuthFromHash(callback)).resolves.toMatchObject({
      userId: "u1",
    });
    expect(env.calls).toHaveLength(1);
    await expect(env.cloud.completeOAuthFromHash(callback)).rejects.toMatchObject({
      code: "oauth_state_invalid",
    });
    expect(env.calls).toHaveLength(1);
  });

  it("sunucu user.id JWT sub ile eşleşmezse oturum yazılmaz", async () => {
    const env = load({
      config: CONFIG,
      handler: () => ({ id: "u2", email: "b@b.co", user_metadata: {} }),
    });
    seedOAuthState(env.storage, "state-1");

    await expect(
      env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), "state-1")),
    ).rejects.toMatchObject({ code: "oauth_identity_mismatch" });
    expect(env.storage.getItem("nexusCloudSession")).toBeNull();
    expect(env.storage.getItem("nexusCurrentUser")).toBeNull();
  });

  it("state-less magic link ancak açık kullanıcı onayıyla oturum açar", async () => {
    const declined = load({ config: CONFIG });
    const confirmDecline = vi.fn(() => false);
    declined.win.confirm = confirmDecline;

    await expect(
      declined.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), undefined, "magiclink")),
    ).resolves.toBeNull();
    expect(confirmDecline).toHaveBeenCalledTimes(1);
    expect(declined.calls).toHaveLength(0);
    expect(declined.storage.getItem("nexusCloudSession")).toBeNull();

    const accepted = load({
      config: CONFIG,
      handler: () => ({ id: "u1", email: "a@b.co", user_metadata: {} }),
    });
    const confirmAccept = vi.fn(() => true);
    accepted.win.confirm = confirmAccept;
    await expect(
      accepted.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), undefined, "magiclink")),
    ).resolves.toMatchObject({ userId: "u1" });
    expect(confirmAccept).toHaveBeenCalledTimes(1);
    expect(accepted.calls).toHaveLength(1);
  });

  it("query ve fragment state çakışması reddedilir; ilgisiz parametreler korunur", async () => {
    const replaceState = vi.fn();
    const token = oauthJwt("u1");
    (globalThis as Record<string, unknown>).location = {
      protocol: "https:",
      origin: "https://app.example",
      pathname: "/nexus-login.html",
      search: "?keep=query&nx_state=query-state",
      hash: `#access_token=${encodeURIComponent(token)}&refresh_token=ref&nx_state=fragment-state&keep=fragment`,
    };
    (globalThis as Record<string, unknown>).history = { replaceState };
    try {
      const env = load({ config: CONFIG });
      seedOAuthState(env.storage, "query-state");

      await expect(env.cloud.completeOAuthFromHash()).rejects.toMatchObject({
        code: "oauth_state_invalid",
      });
      expect(env.calls).toHaveLength(0);
      expect(replaceState).toHaveBeenCalledWith(
        null,
        "",
        "/nexus-login.html?keep=query#keep=fragment",
      );
      expect(env.storage.getItem("nexusCloudSession")).toBeNull();
    } finally {
      delete (globalThis as Record<string, unknown>).location;
      delete (globalThis as Record<string, unknown>).history;
    }
  });

  it("Android relay query ve fragment alanlarını birleştirir", () => {
    const listeners: Record<string, (event: { url: string }) => void> = {};
    const replace = vi.fn();
    (globalThis as Record<string, unknown>).location = { replace, pathname: "/index.html" };
    try {
      load({
        config: CONFIG,
        native: true,
        plugins: {
          Browser: { open: vi.fn(), close: vi.fn().mockResolvedValue(undefined) },
          App: {
            addListener: (name: string, fn: (event: { url: string }) => void) => {
              listeners[name] = fn;
              return Promise.resolve();
            },
            getLaunchUrl: vi.fn().mockResolvedValue(null),
          },
        },
      });

      listeners.appUrlOpen({
        url: "nexus://auth?nx_state=state-1&keep=query#access_token=tok&keep=fragment",
      });
      expect(replace).toHaveBeenCalledWith(
        "nexus-login.html?oauth=1#nx_state=state-1&keep=query&access_token=tok&keep=fragment",
      );
    } finally {
      delete (globalThis as Record<string, unknown>).location;
    }
  });

  it("invite oturum yazmadan parola kurulumuna yönlenir ve recovery ayrı kalır", async () => {
    const token = oauthJwt("u1");
    const replace = vi.fn();
    (globalThis as Record<string, unknown>).location = {
      protocol: "https:",
      origin: "https://app.example",
      pathname: "/nexus-login.html",
      search: "",
      hash: oauthHash(token, undefined, "invite"),
      replace,
    };
    (globalThis as Record<string, unknown>).history = { replaceState: vi.fn() };
    try {
      const env = load({
        config: CONFIG,
        handler: () => ({ id: "u1", email: "a@b.co", user_metadata: {} }),
      });
      env.win.confirm = vi.fn(() => true);
      await expect(env.cloud.completeOAuthFromHash()).resolves.toBeNull();
      expect(replace).toHaveBeenCalledTimes(1);
      const inviteTarget = String(replace.mock.calls[0][0]);
      expect(inviteTarget).toContain("nexus-forgot-password.html#");
      expect(inviteTarget).toContain("access_token=");
      expect(inviteTarget).toContain("type=invite");
      expect(inviteTarget).not.toContain("refresh_token");
      expect(env.calls).toHaveLength(1);
      expect(env.storage.getItem("nexusCloudSession")).toBeNull();

      (globalThis as Record<string, unknown>).location = {
        pathname: "/nexus-forgot-password.html",
        search: "",
        hash: oauthHash(token, undefined, "invite"),
      };
      expect(env.cloud.recoveryTokenFromHash()).toBe(token);

      (globalThis as Record<string, unknown>).location = {
        pathname: "/nexus-forgot-password.html",
        search: "",
        hash: oauthHash(token, undefined, "recovery"),
      };
      expect(env.cloud.recoveryTokenFromHash()).toBe(token);

      replace.mockClear();
      (globalThis as Record<string, unknown>).location = {
        protocol: "https:",
        origin: "https://app.example",
        pathname: "/nexus-login.html",
        search: "",
        hash: oauthHash(token, undefined, "recovery"),
        replace,
      };
      await expect(env.cloud.completeOAuthFromHash()).resolves.toBeNull();
      expect(replace).toHaveBeenCalledTimes(1);
      expect(String(replace.mock.calls[0][0])).toContain("type=recovery");
      expect(env.calls).toHaveLength(2);
      expect(env.storage.getItem("nexusCloudSession")).toBeNull();
    } finally {
      delete (globalThis as Record<string, unknown>).location;
      delete (globalThis as Record<string, unknown>).history;
    }
  });
});

describe("OAuth callback giriş penceresi ve parola kurulumu", () => {
  it("cleanup sırasında response-first yazılan B before-image içine absorbe edilemez", async () => {
    const env = load({
      config: CONFIG,
      handler: (call) =>
        call.url.includes("grant_type=password")
          ? {
              access_token: "tok-a",
              refresh_token: "ref-a",
              expires_in: 3600,
              user: { id: "u1", email: "a@b.co" },
            }
          : { id: "u1", email: "a@b.co", user_metadata: {} },
    });
    await env.cloud.signIn("a@b.co", "parola");
    const token = oauthJwt("u1");
    seedOAuthState(env.storage, "state-1");
    (globalThis as Record<string, unknown>).location = {
      protocol: "https:",
      origin: "https://app.example",
      pathname: "/nexus-login.html",
      search: "?keep=query",
      hash: oauthHash(token, "state-1"),
    };
    (globalThis as Record<string, unknown>).history = {
      replaceState: vi.fn(() => {
        env.storage.setItem(
          "b@b.co_nexusCloudSession",
          JSON.stringify({
            accessToken: "tok-b",
            refreshToken: "ref-b",
            expiresAt: Date.now() + 3600000,
            userId: "u2",
            email: "b@b.co",
          }),
        );
        env.storage.setItem("nexusCloudSessionOwner", "b@b.co");
        env.storage.setItem("nexusCurrentUser", "b@b.co");
        env.storage.setItem("nexusMfaAssuredToken", "tok-b");
      }),
    };
    try {
      await expect(env.cloud.completeOAuthFromHash()).rejects.toMatchObject({
        code: "mfa_required",
      });
      expect(JSON.parse(env.storage.getItem("b@b.co_nexusCloudSession") || "{}").accessToken).toBe(
        "tok-b",
      );
      expect(env.storage.getItem("nexusCloudSessionOwner")).toBe("b@b.co");
      expect(env.storage.getItem("nexusCurrentUser")).toBe("b@b.co");
    } finally {
      delete (globalThis as Record<string, unknown>).location;
      delete (globalThis as Record<string, unknown>).history;
    }
  });

  it("state-less invite onay reddedilirse parola kurulumuna token taşımaz", async () => {
    const token = oauthJwt("u1");
    const replace = vi.fn();
    (globalThis as Record<string, unknown>).location = {
      protocol: "https:",
      origin: "https://app.example",
      pathname: "/nexus-login.html",
      search: "",
      hash: oauthHash(token, undefined, "invite"),
      replace,
    };
    (globalThis as Record<string, unknown>).history = { replaceState: vi.fn() };
    try {
      const env = load({ config: CONFIG });
      env.win.confirm = vi.fn(() => false);
      await expect(env.cloud.completeOAuthFromHash()).resolves.toBeNull();
      expect(env.win.confirm).toHaveBeenCalledTimes(1);
      expect(replace).not.toHaveBeenCalled();
      expect(env.calls).toHaveLength(0);
      expect(env.storage.getItem("nexusCloudSession")).toBeNull();
    } finally {
      delete (globalThis as Record<string, unknown>).location;
      delete (globalThis as Record<string, unknown>).history;
    }
  });

  it("invite exact Bearer'ı doğrular ve token'ı yalnız fragment'te parola kurulumuna taşır", async () => {
    const token = oauthJwt("u1");
    const replace = vi.fn();
    (globalThis as Record<string, unknown>).location = {
      protocol: "https:",
      origin: "https://app.example",
      pathname: "/nexus-login.html",
      search: `?access_token=${encodeURIComponent(token)}&refresh_token=ref&keep=query`,
      hash: "#type=invite&keep=fragment",
      replace,
    };
    (globalThis as Record<string, unknown>).history = { replaceState: vi.fn() };
    try {
      const env = load({
        config: CONFIG,
        handler: () => ({ id: "u1", email: "a@b.co", user_metadata: {} }),
      });
      env.win.confirm = vi.fn(() => true);
      await expect(env.cloud.completeOAuthFromHash()).resolves.toBeNull();
      expect(env.win.confirm).toHaveBeenCalledTimes(1);
      expect(env.calls).toHaveLength(1);
      expect(env.calls[0].method).toBe("GET");
      expect(env.calls[0].headers.Authorization).toBe(`Bearer ${token}`);
      expect(replace).toHaveBeenCalledTimes(1);
      const target = String(replace.mock.calls[0][0]);
      const query = target.slice(0, target.indexOf("#"));
      const fragment = target.slice(target.indexOf("#"));
      expect(query).toBe("nexus-forgot-password.html?keep=query");
      expect(fragment).toContain(`access_token=${encodeURIComponent(token)}`);
      expect(fragment).toContain("type=invite");
      expect(fragment).toContain("keep=fragment");
      expect(target).not.toContain("refresh_token");
      expect(target).not.toContain("nx_state");
      expect(env.storage.getItem("nexusCloudSession")).toBeNull();
    } finally {
      delete (globalThis as Record<string, unknown>).location;
      delete (globalThis as Record<string, unknown>).history;
    }
  });

  it("invite sub/user.id uyumsuzluğunda parola kurulumuna yönlenmez", async () => {
    const token = oauthJwt("u1");
    const replace = vi.fn();
    (globalThis as Record<string, unknown>).location = {
      protocol: "https:",
      origin: "https://app.example",
      pathname: "/nexus-login.html",
      search: "",
      hash: oauthHash(token, undefined, "invite"),
      replace,
    };
    (globalThis as Record<string, unknown>).history = { replaceState: vi.fn() };
    try {
      const env = load({
        config: CONFIG,
        handler: () => ({ id: "u2", email: "b@b.co", user_metadata: {} }),
      });
      env.win.confirm = vi.fn(() => true);
      await expect(env.cloud.completeOAuthFromHash()).rejects.toMatchObject({
        code: "oauth_identity_mismatch",
      });
      expect(replace).not.toHaveBeenCalled();
      expect(env.storage.getItem("nexusCloudSession")).toBeNull();
    } finally {
      delete (globalThis as Record<string, unknown>).location;
      delete (globalThis as Record<string, unknown>).history;
    }
  });

  it("recovery/invite parola PUT öncesi exact Bearer ve sub kullanıcıyı sunucuda doğrular", async () => {
    const token = oauthJwt("u1");
    const valid = load({
      config: CONFIG,
      handler: (call) =>
        call.method === "GET"
          ? { id: "u1", email: "a@b.co", user_metadata: {} }
          : { id: "u1", email: "a@b.co" },
    });
    await expect(
      valid.cloud.setPasswordWithRecoveryToken(token, "yeni-sifre-1"),
    ).resolves.toMatchObject({ id: "u1" });
    expect(valid.calls.map((call) => call.method)).toEqual(["GET", "PUT"]);
    expect(valid.calls[0].headers.Authorization).toBe(`Bearer ${token}`);
    expect(valid.calls[1].headers.Authorization).toBe(`Bearer ${token}`);

    const mismatch = load({
      config: CONFIG,
      handler: () => ({ id: "u2", email: "b@b.co", user_metadata: {} }),
    });
    await expect(
      mismatch.cloud.setPasswordWithRecoveryToken(token, "yeni-sifre-1"),
    ).rejects.toMatchObject({ code: "oauth_identity_mismatch" });
    expect(mismatch.calls.map((call) => call.method)).toEqual(["GET"]);
  });

  it("state-less recovery açık onay ve server doğrulaması olmadan parola kurulumuna yönlenmez", async () => {
    const token = oauthJwt("u1");
    const replace = vi.fn();
    (globalThis as Record<string, unknown>).location = {
      protocol: "https:",
      origin: "https://app.example",
      pathname: "/nexus-login.html",
      search: "",
      hash: oauthHash(token, undefined, "recovery"),
      replace,
    };
    (globalThis as Record<string, unknown>).history = { replaceState: vi.fn() };
    try {
      const declined = load({ config: CONFIG });
      declined.win.confirm = vi.fn(() => false);
      await expect(declined.cloud.completeOAuthFromHash()).resolves.toBeNull();
      expect(declined.win.confirm).toHaveBeenCalledTimes(1);
      expect(replace).not.toHaveBeenCalled();
      expect(declined.calls).toHaveLength(0);

      const accepted = load({
        config: CONFIG,
        handler: () => ({ id: "u1", email: "a@b.co", user_metadata: {} }),
      });
      accepted.win.confirm = vi.fn(() => true);
      await expect(accepted.cloud.completeOAuthFromHash()).resolves.toBeNull();
      expect(accepted.win.confirm).toHaveBeenCalledTimes(1);
      expect(accepted.calls).toHaveLength(1);
      expect(accepted.calls[0].headers.Authorization).toBe(`Bearer ${token}`);
      expect(replace).toHaveBeenCalledTimes(1);
      expect(String(replace.mock.calls[0][0])).toContain("type=recovery");
      expect(accepted.storage.getItem("nexusCloudSession")).toBeNull();
    } finally {
      delete (globalThis as Record<string, unknown>).location;
      delete (globalThis as Record<string, unknown>).history;
    }
  });

  it("süresi dolmuş state callback'i ağ çağrısı yapmadan reddeder", async () => {
    const env = load({ config: CONFIG });
    env.storage.setItem(
      "nexusOAuthState",
      JSON.stringify({ value: "state-1", at: Date.now() - 11 * 60 * 1000 }),
    );
    await expect(
      env.cloud.completeOAuthFromHash(oauthHash(oauthJwt("u1"), "state-1")),
    ).rejects.toMatchObject({ code: "oauth_state_invalid" });
    expect(env.calls).toHaveLength(0);
    expect(env.storage.getItem("nexusOAuthState")).toBeNull();
  });
});

describe("NEXUS+ aboneliği (Whop webhook'u → nexus_entitlements)", () => {
  function withEntitlement(rows: unknown[]) {
    return (call: Call) => {
      const u = new URL(call.url);
      if (u.pathname === "/auth/v1/token") {
        return {
          access_token: "tok",
          refresh_token: "ref",
          expires_in: 3600,
          user: { id: "u1", email: "a@b.co" },
        };
      }
      if (u.pathname === "/rest/v1/nexus_entitlements") return rows;
      return {};
    };
  }

  it.each(["nexus_entitlements", "nexus_family_status", "whop-account"])(
    "%s yanıtı hesap değişiminden sonra yeni kullanıcıya yazılmaz",
    async (endpoint) => {
      const respond = withEntitlement([]);
      const { cloud, storage } = load({
        config: CONFIG,
        user: "a@b.co",
        handler: (call: Call) => {
          if (!new URL(call.url).pathname.endsWith("/" + endpoint)) return respond(call);
          storage.setItem("nexusCurrentUser", "other@example.test");
          if (endpoint === "nexus_entitlements") return [{ plan: "Aile", status: "active" }];
          if (endpoint === "whop-account") return { membership: { plan: "Aile" } };
          return true;
        },
      });
      await cloud.signIn("a@b.co", "parola-123");
      if (endpoint === "whop-account") {
        await expect(cloud.billingAccount("status")).rejects.toThrow("oturum değişti");
      } else {
        expect(await cloud.pullEntitlement()).toMatchObject({ skipped: true });
      }
      expect(storage.getItem("other@example.test_nexusPlusPlan")).toBeNull();
      expect(storage.getItem("other@example.test_nexusPlusMember")).toBeNull();
    },
  );

  it("aktif abonelik yerel plan anahtarlarına yansır (plan, dönem sonu, iptal bilgisi)", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: withEntitlement([
        {
          plan: "Yıllık",
          status: "active",
          cancel_at_period_end: true,
          period_end: "2027-10-31T00:00:00.000Z",
        },
      ]),
    });
    await cloud.signIn("a@b.co", "parola-123");
    const r = await cloud.pullEntitlement();
    expect(r).toMatchObject({ active: true, plan: "Yıllık", cancelAtPeriodEnd: true });
    expect(storage.getItem("a@b.co_nexusPlusPlan")).toBe("Yıllık");
    expect(storage.getItem("a@b.co_nexusPlusEnd")).toBe("2027-10-31T00:00:00.000Z");
    expect(storage.getItem("a@b.co_nexusPlusCancel")).toBe("1");
  });

  it("abonelik yoksa ya da bittiyse yerel plan anahtarları temizlenir", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: withEntitlement([]),
    });
    storage.setItem("a@b.co_nexusPlusPlan", "Aylık");
    storage.setItem("a@b.co_nexusPlusEnd", "2027-01-01T00:00:00.000Z");
    await cloud.signIn("a@b.co", "parola-123");
    const r = await cloud.pullEntitlement();
    expect(r.active).toBe(false);
    expect(storage.getItem("a@b.co_nexusPlusPlan")).toBe(null);
    expect(storage.getItem("a@b.co_nexusPlusEnd")).toBe(null);
  });

  it("abonelik anahtarları hesap durumu tablosuna asla gönderilmez (yalnızca sunucu yazar)", async () => {
    const backend = fakeBackend();
    const { cloud } = await freshDevice(backend, {
      nexusPlusPlan: "Yıllık",
      nexusUserName: "Ayşe",
    });
    await cloud.syncState();
    expect([...backend.db.keys()]).toEqual(["nexusUserName"]);
  });

  it("ödeme bağlantıları plana göre doğru Whop planına gider ve e-postayı taşır", () => {
    const { cloud } = load({ config: CONFIG });
    expect(cloud.checkoutUrl("Yıllık", "a@b.co")).toBe(
      "https://whop.com/checkout/plan_UEXO1F5mjIgWB?email=a%40b.co",
    );
    expect(cloud.checkoutUrl("Aylık", "")).toBe("https://whop.com/checkout/plan_fAMBHwTVE0hR2");
    expect(cloud.checkoutUrl("Bilinmeyen", "a@b.co")).toBe("");
  });

  it("gömülü kasa için plan kimliği Whop adresinin son parçasıdır", () => {
    const { cloud } = load({ config: CONFIG });
    expect(cloud.checkoutPlanId("Aylık", "TRY")).toBe("plan_fAMBHwTVE0hR2");
    expect(cloud.checkoutPlanId("Yıllık", "USD")).toBe("plan_XlA3SacShoiJU");
    expect(cloud.checkoutPlanId("Bilinmeyen", "TRY")).toBe("");
  });

  it("hesap iptali ve durumu whop-account uçuna gider ve plan anahtarlarını günceller", async () => {
    const { cloud, storage, calls } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call: Call) => {
        const u = new URL(call.url);
        if (u.pathname === "/auth/v1/token") {
          return {
            access_token: "tok",
            refresh_token: "ref",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (u.pathname === "/functions/v1/whop-account") {
          const body = JSON.parse(String(call.body || "{}"));
          return {
            membership: {
              plan: "Aylık",
              currency: "TRY",
              periodEnd: "2027-11-01T00:00:00.000Z",
              cancelAtPeriodEnd: body.action === "cancel",
            },
            payments: [{ amount: "499.99", currency: "TRY", status: "paid" }],
          };
        }
        return {};
      },
    });
    await cloud.signIn("a@b.co", "parola-123");
    const status = await cloud.billingAccount("status");
    expect(status.membership.plan).toBe("Aylık");
    expect(storage.getItem("a@b.co_nexusPlusPlan")).toBe("Aylık");
    const canceled = await cloud.billingAccount("cancel");
    expect(canceled.membership.cancelAtPeriodEnd).toBe(true);
    expect(storage.getItem("a@b.co_nexusPlusCancel")).toBe("1");
    const accountCalls = calls.filter((c) => c.url.includes("/functions/v1/whop-account"));
    expect(accountCalls).toHaveLength(2);
    expect(accountCalls[1].method).toBe("POST");
    expect(JSON.parse(String(accountCalls[1].body)).action).toBe("cancel");
  });

  it("Aile sahibi abonelik ekranında yetkisini korur; aralık ve plan yazılır", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call: Call) => {
        const u = new URL(call.url);
        if (u.pathname === "/auth/v1/token") {
          return {
            access_token: "tok",
            refresh_token: "ref",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (u.pathname === "/functions/v1/whop-account") {
          return {
            membership: { plan: "Aile", interval: "Yıllık", currency: "TRY" },
            payments: [],
          };
        }
        return {};
      },
    });
    await cloud.signIn("a@b.co", "parola-123");
    await cloud.billingAccount("status");
    expect(storage.getItem("a@b.co_nexusPlusPlan")).toBe("Aile");
    expect(storage.getItem("a@b.co_nexusPlusInterval")).toBe("Yıllık");
  });

  it("Aile üyesinin yetkisi, kendi üyeliği olmadığı için silinmez", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call: Call) => {
        const u = new URL(call.url);
        if (u.pathname === "/auth/v1/token") {
          return {
            access_token: "tok",
            refresh_token: "ref",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (u.pathname === "/functions/v1/whop-account") return { membership: null, payments: [] };
        if (u.pathname === "/rest/v1/nexus_entitlements") return [];
        if (u.pathname === "/rest/v1/rpc/nexus_family_status") return true;
        return {};
      },
    });
    await cloud.signIn("a@b.co", "parola-123");
    await cloud.pullEntitlement();
    await cloud.billingAccount("status");
    expect(storage.getItem("a@b.co_nexusPlusPlan")).toBe("Aile");
    expect(storage.getItem("a@b.co_nexusPlusMember")).toBe("1");
  });

  it("Aile geçişleri isteğe bağlıdır ve tek işlemde çalışır", () => {
    const workflow = readFileSync(join(REPO_ROOT, ".github/workflows/supabase-deploy.yml"), "utf8");
    expect(workflow).toMatch(/apply_family_updates:[\s\S]*?default: false/);
    const step = workflow.split("if: inputs.apply_family_updates")[1]?.split("- name:")[0];
    expect(step).toMatch(
      /BEGIN;[\s\S]*20261222_function_hardening\.sql[\s\S]*20261223_family_plan_allowed\.sql[\s\S]*COMMIT;[\s\S]*supabase db query/,
    );
  });

  it("Aile plan kimlikleri üç ödeme fonksiyonunda ve veritabanı kısıtında tanınır", () => {
    const read = (p: string) => readFileSync(join(REPO_ROOT, "supabase", p), "utf8");
    for (const id of ["plan_jA42UHlGUul9o", "plan_uKQVApsbTWZaL"]) {
      for (const fn of ["whop-webhook", "whop-account", "whop-checkout"]) {
        expect(read(`functions/${fn}/index.ts`)).toContain(id);
      }
    }
    expect(read("migrations/20261223_family_plan_allowed.sql")).toContain("'Aile'");
  });

  it("ödeme oturumu whop-checkout uçundan alınır; plan adı ve para birimi gider, kimlik gitmez", async () => {
    const { cloud, calls } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call: Call) => {
        const u = new URL(call.url);
        if (u.pathname === "/auth/v1/token") {
          return {
            access_token: "tok",
            refresh_token: "ref",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (u.pathname === "/functions/v1/whop-checkout") {
          return {
            session: "ch_abc",
            purchaseUrl: "https://whop.com/checkout/plan_x?session=ch_abc",
          };
        }
        return {};
      },
    });
    await cloud.signIn("a@b.co", "parola-123");
    const co = await cloud.createCheckoutSession("Yıllık", "USD");
    expect(co.session).toBe("ch_abc");
    expect(co.purchaseUrl).toContain("session=ch_abc");
    const call = calls.find((c) => c.url.includes("/functions/v1/whop-checkout"))!;
    expect(call.method).toBe("POST");
    expect(JSON.parse(String(call.body))).toEqual({ plan: "Yıllık", currency: "USD" });
  });

  it("ödeme oturumu geçersiz yanıt dönerse reddedilir (sahte başarı yok)", async () => {
    const { cloud } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call: Call) => {
        const u = new URL(call.url);
        if (u.pathname === "/auth/v1/token") {
          return {
            access_token: "tok",
            refresh_token: "ref",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        return {};
      },
    });
    await cloud.signIn("a@b.co", "parola-123");
    await expect(cloud.createCheckoutSession("Aylık", "TRY")).rejects.toThrow();
  });

  it("bitmiş Whop üyeliği aktif abonelik sayılmaz", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "a@b.co",
      handler: (call: Call) => {
        const u = new URL(call.url);
        if (u.pathname === "/auth/v1/token") {
          return {
            access_token: "tok",
            refresh_token: "ref",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          };
        }
        if (u.pathname === "/functions/v1/whop-account") {
          return {
            membership: { plan: "Aylık", currency: "TRY", status: "expired", ended: true },
            payments: [],
          };
        }
        return {};
      },
    });
    await cloud.signIn("a@b.co", "parola-123");
    storage.setItem("a@b.co_nexusPlusPlan", "Aylık");
    await cloud.billingAccount("status");
    expect(storage.getItem("a@b.co_nexusPlusPlan")).toBe(null);
  });

  it("webhook aboneliği önce ödeme oturumundaki hesap kimliğiyle bağlar", () => {
    const hook = readFileSync(
      join(REPO_ROOT, "supabase", "functions", "whop-webhook", "index.ts"),
      "utf8",
    );
    expect(hook).toContain("metadata?.nexus_user_id");
    expect(hook).toContain("/auth/v1/admin/users/");
    const checkout = readFileSync(
      join(REPO_ROOT, "supabase", "functions", "whop-checkout", "index.ts"),
      "utf8",
    );
    expect(checkout).toContain("nexus_user_id: user.id");
    expect(checkout).toContain("anon.auth.getUser()");
    for (const id of [
      "plan_fAMBHwTVE0hR2",
      "plan_UEXO1F5mjIgWB",
      "plan_HIySYESquBqlg",
      "plan_XlA3SacShoiJU",
    ]) {
      expect(checkout).toContain(id);
    }
  });

  it("USD planları yurt dışı için ayrı Whop bağlantılarına gider ve fiyatlar dile göre gelir", () => {
    const { cloud } = load({ config: CONFIG });
    expect(cloud.checkoutUrl("Yıllık", "", "USD")).toBe(
      "https://whop.com/checkout/plan_XlA3SacShoiJU",
    );
    expect(cloud.checkoutUrl("Aylık", "", "USD")).toBe(
      "https://whop.com/checkout/plan_HIySYESquBqlg",
    );
    expect(cloud.prices("USD")["Aylık"]).toBe("$11.99");
    expect(cloud.prices("TRY")["Yıllık"]).toBe("₺3.999,99");
  });

  it("webhook işlevi dört planı (TRY + USD) para birimiyle tanır", () => {
    const src = readFileSync(
      join(REPO_ROOT, "supabase", "functions", "whop-webhook", "index.ts"),
      "utf8",
    );
    for (const id of [
      "plan_fAMBHwTVE0hR2",
      "plan_UEXO1F5mjIgWB",
      "plan_HIySYESquBqlg",
      "plan_XlA3SacShoiJU",
    ]) {
      expect(src).toContain(id);
    }
    expect(src).toContain('currency: "USD"');
  });
  it("webhook işlevi yalnızca bu iki Whop planını tanır ve imza doğrular", () => {
    const src = readFileSync(
      join(REPO_ROOT, "supabase", "functions", "whop-webhook", "index.ts"),
      "utf8",
    );
    expect(src).toContain("plan_fAMBHwTVE0hR2");
    expect(src).toContain("plan_UEXO1F5mjIgWB");
    expect(src).toContain("invalid signature");
    expect(src).toContain("WHOP_WEBHOOK_SECRET");
  });

  it("tablo: RLS açık, istemci için yazma politikası yok (yalnızca select)", () => {
    const sql = readFileSync(
      join(REPO_ROOT, "supabase", "migrations", "0003_nexus_entitlements.sql"),
      "utf8",
    );
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("nexus_entitlements_select_own");
    expect(sql).not.toMatch(/for (insert|update|delete)/);
  });
});

describe("şema dosyası", () => {
  it("hesap durumu tablosu: RLS açık, kendi satırı politikaları ve boyut sınırı var", () => {
    const sql = readFileSync(
      join(REPO_ROOT, "supabase", "migrations", "0002_nexus_user_state.sql"),
      "utf8",
    );
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("primary key (user_id, key)");
    expect(sql).toContain("references auth.users");
    expect(sql).toContain("char_length(value) <= 600000");
    for (const verb of ["select", "insert", "update", "delete"]) {
      expect(sql).toContain(`nexus_user_state_${verb}_own`);
    }
  });

  it("RLS açık, birleşik anahtar ve kendi-kaydı politikaları tanımlı", () => {
    const path = join(REPO_ROOT, "supabase", "migrations", "0001_nexus_devices.sql");
    expect(existsSync(path)).toBe(true);
    const sql = readFileSync(path, "utf8");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("primary key (user_id, device_id)");
    expect(sql).toContain("auth.uid() = user_id");
    expect(sql).toContain("references auth.users");
  });
});

describe("oturum anahtarı: e-posta büyük/küçük harf", () => {
  /* Kanıtlanan hata: auth.js, nexusCurrentUser'ı kullanıcının yazdığı gibi saklar;
     Supabase (GoTrue) ise e-postayı küçülterek döndürür. writeSession oturumu
     session.email ile, readSession ise aktif kullanıcının önekiyle okuyordu →
     "Ensar@Gmail.com" yazan bir kullanıcının oturumu hiç bulunamıyor, bulut senkronu
     üç platformda da (web/masaüstü/Android) sessizce duruyordu. */
  const sessionHandler = (call: Call) => {
    if (call.url.includes("/auth/v1/token")) {
      return {
        access_token: "at-1",
        refresh_token: "rt-1",
        expires_in: 3600,
        user: { id: "u1", email: "ensar@gmail.com" },
      };
    }
    return { body: [] };
  };

  it("sunucu e-postayı küçülterek döndürse bile oturum okunur", async () => {
    const { cloud } = load({ config: CONFIG, user: "Ensar@Gmail.com", handler: sessionHandler });
    await cloud.signIn("Ensar@Gmail.com", "sifre123");
    const s = await cloud.session();
    expect(s && s.accessToken).toBe("at-1");
  });

  it("oturum bulununca cihaz çekme isteğine erişim belirteci eşlik eder", async () => {
    const { cloud, calls } = load({
      config: CONFIG,
      user: "Ensar@Gmail.com",
      handler: sessionHandler,
    });
    await cloud.signIn("Ensar@Gmail.com", "sifre123");
    await cloud.pullDevices();
    const pull = calls.find((c) => c.url.includes("/rest/v1/nexus_devices"));
    expect(pull).toBeTruthy();
    expect((pull as Call).headers.Authorization).toBe("Bearer at-1");
  });

  it("çıkış, büyük/küçük harf fark etmeksizin tüm oturum kayıtlarını siler", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "Ensar@Gmail.com",
      handler: sessionHandler,
    });
    await cloud.signIn("Ensar@Gmail.com", "sifre123");
    await cloud.signOut();
    const kalan = [...storage._map.keys()].filter((k) => k.endsWith("nexusCloudSession"));
    expect(kalan).toEqual([]);
    expect(storage.getItem("nexusCloudSessionOwner")).toBe(null);
    expect(await cloud.session()).toBe(null);
  });

  it("yerel hesabın yazımı bulutla birleşince veriler kanonik anahtarın altına taşınır", async () => {
    const { cloud, storage, win } = load({
      config: CONFIG,
      user: "Ensar@Gmail.com",
      handler: sessionHandler,
    });
    // Bulut yapılandırması yokken (yerel mod) kullanıcının yazdığı gibi saklanmış kayıtlar:
    // Supabase girişinden sonra bu önek hiç okunmuyor, cihazlar ve ayarlar kaybolmuş gibi
    // görünüyordu. Artık yalnızca harf farkı varsa tek yazımın altına taşınır.
    storage.setItem(
      "Ensar@Gmail.com_nexusPairedDevices",
      JSON.stringify([{ id: "lamp-1", name: "Lamba" }]),
    );
    storage.setItem("Ensar@Gmail.com_nexusTheme", "gece");
    await cloud.signIn("Ensar@Gmail.com", "sifre123");
    const get = win.nexusGetItem as (k: string) => string | null;
    expect(storage.getItem("nexusCurrentUser")).toBe("ensar@gmail.com");
    expect(JSON.parse(get("nexusPairedDevices") || "[]")[0].id).toBe("lamp-1");
    expect(get("nexusTheme")).toBe("gece");
    expect([...storage._map.keys()].filter((k) => k.startsWith("Ensar@"))).toEqual([]);
  });

  it("farklı bir adresin kayıtları taşınmaz (yalnızca harf farkı ele alınır)", async () => {
    const { cloud, storage } = load({
      config: CONFIG,
      user: "Ensar@Gmail.com",
      handler: sessionHandler,
    });
    storage.setItem("baska@ornek.com_nexusPairedDevices", '[{"id":"x"}]');
    await cloud.signIn("Ensar@Gmail.com", "sifre123");
    expect(storage.getItem("baska@ornek.com_nexusPairedDevices")).toBe('[{"id":"x"}]');
  });
});

/* Sayfalar oturumu doğrudan depodan okumaya kalkarsa alan adları karışıyordu:
   cloud-sync nesneyi camelCase yazar (accessToken), GoTrue yanıtı yılan kafesidir
   (access_token). Hesap silme akışı bu yüzden hiç çalışmıyordu — sınıfın geri
   gelmesini bu tarama engeller. */
describe("oturum alan adları: sayfalar camelCase okur", () => {
  const pages = readdirSync(REPO_ROOT).filter((f) => /^nexus-.*\.html$/.test(f));

  it("hiçbir sayfa depodaki oturumdan yılan kafesi alan okumaz", () => {
    const offending = pages.filter((f) =>
      /\.\s*(access_token|refresh_token|expires_in|user_metadata)\b/.test(
        readFileSync(join(REPO_ROOT, f), "utf8"),
      ),
    );
    expect(offending).toEqual([]);
  });

  it("hesap silme akışı cloud-sync'in kendi owner-pinli API'sini kullanır", () => {
    const src = ["nexus-account-security.html", "nexus-account-security-page.js"]
      .map((file) => readFileSync(join(REPO_ROOT, "src", "app", file), "utf8"))
      .join("\n");
    expect(src).toContain("cloud.deleteAccount()");
    expect(CLOUD_SYNC).toContain("function deleteAccount()");
    expect(CLOUD_SYNC).toContain("sameAccount(current, readSession())");
  });

  it("paketlerin hepsi aynı cloud-sync kodunu taşır (tüm mirror'lar tek kaynak)", () => {
    const root = readFileSync(join(REPO_ROOT, "src", "app", "cloud-sync.js"), "utf8");
    for (const copy of [
      "www",
      "desktop/app",
      "android/app/src/main/assets/public",
      "ios/App/App/public",
    ]) {
      const file = join(REPO_ROOT, copy, "cloud-sync.js");
      if (!existsSync(file)) continue;
      expect(readFileSync(file, "utf8")).toBe(root);
    }
  });

  it("dağıtılacak paketlerde bulut yapılandırması boş değil (senkron kapalı olmasın)", () => {
    for (const copy of ["www", "desktop/app", "android/app/src/main/assets/public"]) {
      const file = join(REPO_ROOT, copy, "cloud-config.js");
      if (!existsSync(file)) continue; // CI'de üretilir: scripts/ensure-cloud-config.mjs
      const text = readFileSync(file, "utf8");
      expect(/url:\s*"https:\/\//.test(text)).toBe(true);
      expect(/anonKey:\s*".{20,}"/.test(text)).toBe(true);
    }
  });
});

/* Realtime: başka cihazdaki değişiklik 45 saniye beklenmeden uygulanmalı.
   Testler ham WebSocket çerçevesini (phx_join / postgres_changes / heartbeat) sahte
   bir soketle doğrular; sunucu tarafında yayın üyeliği gerekir — see
   supabase/migrations/20261025_realtime_publication.sql. */
type Phx = {
  topic: string;
  event: string;
  payload: Record<string, any>;
  ref: string;
  tenant: string;
};

class FakeSocket {
  static OPEN = 1;
  readyState = 0;
  sent: Phx[] = [];
  closed = 0;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public url: string) {}
  open() {
    this.readyState = FakeSocket.OPEN;
    if (this.onopen) this.onopen();
  }
  send(text: string) {
    this.sent.push(JSON.parse(text) as Phx);
  }
  /** Sunucudan gelen tablo değişikliğini taklit eder. */
  emit(table: string, data: Record<string, unknown>) {
    if (!this.onmessage) return;
    this.onmessage({
      data: JSON.stringify({
        topic: "realtime:nexus-hesap",
        event: "postgres_changes",
        payload: { data: { table, ...data } },
      }),
    });
  }
  close() {
    this.closed++;
    this.readyState = 3;
    if (this.onclose) this.onclose();
  }
}

function rawRealtime(table: string, data: Record<string, unknown>) {
  return {
    data: JSON.stringify({
      topic: "realtime:nexus-hesap",
      event: "postgres_changes",
      payload: { data: { table, ...data } },
    }),
  };
}

const RT_CONFIG = { url: "https://ornek.supabase.co", anonKey: "anon-anahtar" };
const rtHandler = (call: Call) => {
  if (call.url.includes("/auth/v1/token")) {
    return {
      access_token: "at-rt",
      refresh_token: "rt-rt",
      expires_in: 3600,
      user: { id: "u-rt", email: "ayse@ornek.com" },
    };
  }
  if (call.url.includes("nexus_entitlements")) {
    return {
      body: [
        { plan: "Yıllık", status: "active", currency: "TRY", period_end: "2027-01-01T00:00:00Z" },
      ],
    };
  }
  return { body: [] };
};

async function withRealtime(
  seed?: (storage: ReturnType<typeof makeStorage>) => void,
  windowEvents = false,
) {
  const sockets: FakeSocket[] = [];
  const loaded = load({
    config: RT_CONFIG,
    user: "ayse@ornek.com",
    handler: rtHandler,
    windowEvents,
    WebSocket: class extends FakeSocket {
      constructor(url: string) {
        super(url);
        sockets.push(this);
      }
    },
  });
  await loaded.cloud.signIn("ayse@ornek.com", "sifre123");
  if (seed) seed(loaded.storage);
  loaded.cloud.startRealtime();
  await new Promise((r) => setTimeout(r, 0));
  const sock = sockets[sockets.length - 1];
  if (sock) sock.open();
  return { ...loaded, sock, sockets };
}

async function withOwnerRealtime(
  owner: string,
  uid: string,
  seed?: (storage: ReturnType<typeof makeStorage>) => void,
) {
  const sockets: FakeSocket[] = [];
  const loaded = load({
    config: RT_CONFIG,
    user: owner,
    handler: (call: Call) => {
      if (call.url.includes("/auth/v1/token")) {
        return {
          access_token: `at-${uid}`,
          refresh_token: `rt-${uid}`,
          expires_in: 3600,
          user: { id: uid, email: owner },
        };
      }
      return { body: [] };
    },
    WebSocket: class extends FakeSocket {
      constructor(url: string) {
        super(url);
        sockets.push(this);
      }
    },
  });
  await loaded.cloud.signIn(owner, "sifre123");
  if (seed) seed(loaded.storage);
  loaded.cloud.startRealtime();
  await new Promise((r) => setTimeout(r, 0));
  const sock = sockets[sockets.length - 1];
  if (sock) sock.open();
  return { ...loaded, sock, sockets };
}

async function withSwitchableRealtime() {
  const sockets: FakeSocket[] = [];
  const handler = (call: Call) => {
    if (call.url.includes("/auth/v1/token")) {
      const body = JSON.parse(String(call.body || "{}"));
      const email = String(body.email || "a@ornek.com");
      const uid = email === "b@ornek.com" ? "u-b" : "u-a";
      return {
        access_token: `at-${uid}`,
        refresh_token: `rt-${uid}`,
        expires_in: 3600,
        user: { id: uid, email },
      };
    }
    return { body: [] };
  };
  const loaded = load({
    config: RT_CONFIG,
    user: "a@ornek.com",
    handler,
    WebSocket: class extends FakeSocket {
      constructor(url: string) {
        super(url);
        sockets.push(this);
      }
    },
  });
  await loaded.cloud.signIn("a@ornek.com", "sifre123");
  loaded.cloud.startRealtime();
  await new Promise((r) => setTimeout(r, 0));
  const first = sockets[0];
  first.open();
  return { ...loaded, sockets, first };
}

function captureReconnectCallbacks() {
  const realSet = globalThis.setTimeout as any;
  const realClear = globalThis.clearTimeout as any;
  const callbacks = new Map<number, () => void>();
  const cleared: number[] = [];
  let nextId = 1;
  const setSpy = vi.spyOn(globalThis, "setTimeout").mockImplementation(((
    handler: (...args: any[]) => void,
    timeout?: number,
    ...args: any[]
  ) => {
    if (timeout === 1000) {
      const id = nextId++;
      callbacks.set(id, () => handler(...args));
      return id;
    }
    return realSet(handler, timeout, ...args);
  }) as any);
  const clearSpy = vi.spyOn(globalThis, "clearTimeout").mockImplementation(((id: any) => {
    const numeric = Number(id);
    if (callbacks.has(numeric)) {
      cleared.push(numeric);
      return;
    }
    return realClear(id);
  }) as any);
  return {
    callbacks,
    cleared,
    restore() {
      setSpy.mockRestore();
      clearSpy.mockRestore();
    },
  };
}

describe("anlık senkron (Supabase Realtime, ham WebSocket)", () => {
  it("oturum varsa doğru kanala ve doğru filtrelerle abone olur", async () => {
    const { sock } = await withRealtime();
    expect(sock.url).toBe(
      "wss://ornek.supabase.co/realtime/v1/websocket?apikey=anon-anahtar&vsn=1.0.0",
    );
    const join = sock.sent[0];
    expect(join.event).toBe("phx_join");
    expect(join.topic).toBe("realtime:nexus-hesap");
    expect(join.tenant).toBe("ornek");
    expect(join.payload.access_token).toBe("at-rt");
    const tables = join.payload.config.postgres_changes.map((c: Record<string, string>) => c.table);
    expect(tables).toEqual([
      "nexus_user_state",
      "nexus_devices",
      "nexus_entitlements",
      "households",
      "household_members",
      "household_messages",
      "household_activity",
      "household_board_items",
    ]);
    expect(join.payload.config.postgres_changes[0].filter).toBe("user_id=eq.u-rt");
    expect(join.payload.config.postgres_changes[2].filter).toBe("email=eq.ayse@ornek.com");
  });

  it("oturum yoksa soket bile açmaz (yerel modda gereksiz bağlantı yok)", async () => {
    let constructed = 0;
    class CountingSocket extends FakeSocket {
      constructor(url: string) {
        super(url);
        constructed++;
      }
    }
    const { cloud } = load({
      config: RT_CONFIG,
      user: "ayse@ornek.com",
      WebSocket: CountingSocket,
    });
    cloud.startRealtime();
    await new Promise((r) => setTimeout(r, 0));
    expect(constructed).toBe(0);
    expect(cloud.realtimeActive()).toBe(false);
  });

  it("hesap durumu değişikliği yerelde geçerli olur", async () => {
    const { storage, sock } = await withRealtime();
    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "gece",
        updated_at: "2026-10-25T10:00:00Z",
      },
    });
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe("gece");
  });

  it("realtime state satırı session userId kanıtı olmadan yazılmaz", async () => {
    const { storage, sock } = await withRealtime();

    for (const userId of ["u-other", null]) {
      sock.emit("nexus_user_state", {
        event_type: "UPDATE",
        record: {
          user_id: userId,
          key: "nexusTheme",
          value: "attacker",
          updated_at: "2026-12-28T00:00:00Z",
        },
      });
    }
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBeNull();
    expect(storage.getItem("nexusCloudMeta:u-other")).toBeNull();
    expect(JSON.parse(storage.getItem("nexusCloudMeta:u-rt") || "{}")).not.toHaveProperty(
      "nexusTheme",
    );

    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "gece",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe("gece");
  });

  it("realtime DELETE old_record değerini geri yazmaz; yalnız proven key ve meta'yı siler", async () => {
    const { storage, sock } = await withRealtime((s) => {
      s.setItem("ayse@ornek.com_nexusTheme", "local-newer");
      s.setItem(
        "nexusCloudMeta:u-rt",
        JSON.stringify({ nexusTheme: { h: "old", t: "2026-12-27T00:00:00Z" } }),
      );
    });

    sock.emit("nexus_user_state", {
      event_type: "DELETE",
      old_record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "old-remote",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBeNull();
    expect(JSON.parse(storage.getItem("nexusCloudMeta:u-rt") || "{}")).not.toHaveProperty(
      "nexusTheme",
    );

    storage.setItem("ayse@ornek.com_nexusTheme", "local-after-delete");
    sock.emit("nexus_user_state", {
      old_record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "old-remote",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe("local-after-delete");
  });

  it("cross-user realtime DELETE yerel state ve meta'yı silemez", async () => {
    const { storage, sock } = await withRealtime((s) => {
      s.setItem("ayse@ornek.com_nexusTheme", "local-keep");
      s.setItem(
        "nexusCloudMeta:u-rt",
        JSON.stringify({ nexusTheme: { h: "keep", t: "2026-12-27T00:00:00Z" } }),
      );
    });
    const metaBefore = storage.getItem("nexusCloudMeta:u-rt");

    sock.emit("nexus_user_state", {
      event_type: "DELETE",
      old_record: {
        user_id: "u-other",
        key: "nexusTheme",
        value: "attacker",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });

    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe("local-keep");
    expect(storage.getItem("nexusCloudMeta:u-rt")).toBe(metaBefore);
    expect(storage.getItem("nexusCloudMeta:u-other")).toBeNull();
  });

  it("belirsiz underscore realtime satırını yazmaz; colon quiet-key uygulanır", async () => {
    const { storage, sock } = await withRealtime();

    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: {
        user_id: "u-rt",
        key: "nexusNotif_quietEnabled",
        value: "true",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });
    expect(storage.getItem("ayse@ornek.com_nexusNotif_quietEnabled")).toBeNull();

    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: {
        user_id: "u-rt",
        key: "nexusInstantNotif:quietEnabled",
        value: "true",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });
    expect(storage.getItem("ayse@ornek.com_nexusInstantNotif:quietEnabled")).toBe("true");
    const meta = JSON.parse(storage.getItem("nexusCloudMeta:u-rt") || "{}");
    expect(meta).not.toHaveProperty("nexusNotif_quietEnabled");
    expect(meta).toHaveProperty("nexusInstantNotif:quietEnabled");
  });

  it("reverse owner parse realtime UPDATE ve DELETE yerel kanıtı değiştiremez", async () => {
    const owner = "a@b.co_nexusnotif";
    const full = "a@b.co_nexusnotif_quietEnabled";
    const { storage, sock } = await withOwnerRealtime(owner, "u-long", (s) => {
      s.setItem(full, "LOCAL-KEEP");
      s.setItem(
        "nexusCloudMeta:u-long",
        JSON.stringify({ quietEnabled: { h: "keep", t: "2026-12-28T00:00:00Z" } }),
      );
    });
    const metaBefore = storage.getItem("nexusCloudMeta:u-long");

    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: {
        user_id: "u-long",
        key: "quietEnabled",
        value: "REMOTE-ATTACK",
        updated_at: "2026-12-29T00:00:00Z",
      },
    });
    const afterUpdate = storage.getItem(full);
    sock.emit("nexus_user_state", {
      event_type: "DELETE",
      old_record: { user_id: "u-long", key: "quietEnabled", value: "LOCAL-KEEP" },
    });

    expect({
      afterUpdate,
      afterDelete: storage.getItem(full),
      meta: storage.getItem("nexusCloudMeta:u-long"),
    }).toEqual({ afterUpdate: "LOCAL-KEEP", afterDelete: "LOCAL-KEEP", meta: metaBefore });
  });

  it("oturum ve cihaz anahtarı durum tablosundan ASLA üzerine yazılmaz", async () => {
    const { storage, sock } = await withRealtime();
    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: { user_id: "u-rt", key: "nexusCloudSession", value: "sahte" },
    });
    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: { user_id: "u-rt", key: "nexusPairedDevices", value: "[]" },
    });
    // Oturum yerinde ve gerçek değeriyle duruyor; saldırgan/bozuk satır geçersiz.
    expect(storage.getItem("ayse@ornek.com_nexusCloudSession")).toContain("at-rt");
    expect(storage.getItem("ayse@ornek.com_nexusPairedDevices")).toBe(null);
  });

  it("push token realtime durum satırıyla yerelde ASLA üzerine yazılmaz", async () => {
    const local = JSON.stringify({ token: "LOCAL-TOKEN", at: 123 });
    const { storage, sock } = await withRealtime((s) =>
      s.setItem("ayse@ornek.com_nexusPushToken", local),
    );
    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: {
        user_id: "u-rt",
        key: "nexusPushToken",
        value: JSON.stringify({ token: "REMOTE-TOKEN", at: 456 }),
        updated_at: "2026-10-25T10:00:00Z",
      },
    });
    expect(storage.getItem("ayse@ornek.com_nexusPushToken")).toBe(local);
  });

  it("cross-user device INSERT ve DELETE yerel listeyi değiştiremez", async () => {
    const { storage, sock } = await withRealtime((s) =>
      s.setItem(
        "ayse@ornek.com_nexusPairedDevices",
        JSON.stringify([{ id: "lamp-1", name: "Lamba", protocol: "shelly", host: "192.168.1.9" }]),
      ),
    );

    sock.emit("nexus_devices", {
      event_type: "INSERT",
      record: {
        user_id: "u-other",
        device_id: "plug-2",
        name: "Priz",
        protocol: "tapo",
        host: "192.168.1.20",
      },
    });
    sock.emit("nexus_devices", {
      event_type: "DELETE",
      old_record: { user_id: "u-other", device_id: "lamp-1" },
    });

    const list = JSON.parse(storage.getItem("ayse@ornek.com_nexusPairedDevices") || "[]");
    expect(list.map((d: { id: string }) => d.id)).toEqual(["lamp-1"]);
  });

  it("cihaz eklemesi ve silmesi eşlenir", async () => {
    const { storage, sock } = await withRealtime((s) =>
      s.setItem(
        "ayse@ornek.com_nexusPairedDevices",
        JSON.stringify([{ id: "lamp-1", name: "Lamba", protocol: "shelly", host: "192.168.1.9" }]),
      ),
    );
    sock.emit("nexus_devices", {
      event_type: "INSERT",
      record: {
        user_id: "u-rt",
        device_id: "plug-2",
        name: "Priz",
        protocol: "tapo",
        host: "192.168.1.20",
      },
    });
    let list = JSON.parse(storage.getItem("ayse@ornek.com_nexusPairedDevices") || "[]");
    expect(list.map((d: { id: string }) => d.id).sort()).toEqual(["lamp-1", "plug-2"]);
    sock.emit("nexus_devices", {
      event_type: "DELETE",
      old_record: { user_id: "u-rt", device_id: "lamp-1" },
    });
    list = JSON.parse(storage.getItem("ayse@ornek.com_nexusPairedDevices") || "[]");
    expect(list.map((d: { id: string }) => d.id)).toEqual(["plug-2"]);

    sock.emit("nexus_devices", {
      old_record: {
        user_id: "u-rt",
        device_id: "lamp-1",
        name: "Lamba",
        protocol: "shelly",
        host: "192.168.1.9",
      },
    });
    list = JSON.parse(storage.getItem("ayse@ornek.com_nexusPairedDevices") || "[]");
    expect(list.map((d: { id: string }) => d.id)).toEqual(["plug-2"]);
  });

  it("signOut olmadan hesap değişiminde A soketi kapanır ve yalnız B soketi kalır", async () => {
    const { cloud, storage, sockets, first: a } = await withSwitchableRealtime();
    const staleA = a.onmessage!;

    await cloud.signIn("b@ornek.com", "sifre123");
    // auth.js başarılı girişten sonra aktif sahibi de değiştirir.
    storage.setItem("nexusCurrentUser", "b@ornek.com");
    cloud.startRealtime();
    await new Promise((r) => setTimeout(r, 0));

    expect(sockets).toHaveLength(2);
    const b = sockets[1];
    b.open();
    expect(a.closed).toBe(1);

    b.emit("nexus_user_state", {
      event_type: "UPDATE",
      record: {
        user_id: "u-b",
        key: "nexusTheme",
        value: "b-live",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });
    expect(storage.getItem("b@ornek.com_nexusTheme")).toBe("b-live");

    staleA(
      rawRealtime("nexus_user_state", {
        event_type: "UPDATE",
        record: {
          user_id: "u-b",
          key: "nexusTheme",
          value: "stale-a",
          updated_at: "2026-12-28T00:00:01Z",
        },
      }),
    );
    expect(storage.getItem("b@ornek.com_nexusTheme")).toBe("b-live");
  });

  it("doğal kapanan eski soket yeni kullanıcının uid kanıtını ödünç alamaz", async () => {
    const { cloud, storage, sockets, first: a } = await withSwitchableRealtime();
    const staleA = a.onmessage!;
    a.close();

    await cloud.signIn("b@ornek.com", "sifre123");
    storage.setItem("nexusCurrentUser", "b@ornek.com");
    cloud.startRealtime();
    await new Promise((r) => setTimeout(r, 0));
    expect(sockets).toHaveLength(2);
    const b = sockets[1];
    b.open();

    staleA(
      rawRealtime("nexus_user_state", {
        event_type: "UPDATE",
        record: {
          user_id: "u-b",
          key: "nexusTheme",
          value: "cross-user-stale",
          updated_at: "2026-12-28T00:00:00Z",
        },
      }),
    );
    staleA(
      rawRealtime("nexus_devices", {
        event_type: "INSERT",
        record: {
          user_id: "u-b",
          device_id: "device-b",
          name: "Device B",
          protocol: "tapo",
          host: "192.168.1.20",
        },
      }),
    );

    expect(storage.getItem("b@ornek.com_nexusTheme")).toBeNull();
    expect(storage.getItem("b@ornek.com_nexusPairedDevices")).toBeNull();
    expect(storage.getItem("nexusCloudMeta:u-b")).toBeNull();
  });

  it("aynı uid için doğal kapanan soketin stale replay'i yeni sokete uygulanmaz", async () => {
    const { cloud, storage, sockets, first: a1 } = await withSwitchableRealtime();
    const staleA1 = a1.onmessage!;
    a1.close();

    cloud.startRealtime();
    await new Promise((r) => setTimeout(r, 0));
    expect(sockets).toHaveLength(2);
    const a2 = sockets[1];
    a2.open();
    storage.setItem("a@ornek.com_nexusTheme", "current");

    staleA1(
      rawRealtime("nexus_user_state", {
        event_type: "UPDATE",
        record: {
          user_id: "u-a",
          key: "nexusTheme",
          value: "stale-replay",
          updated_at: "2026-12-28T00:00:00Z",
        },
      }),
    );
    expect(storage.getItem("a@ornek.com_nexusTheme")).toBe("current");
  });

  it("operasyon taşımayan state record frame'leri yerel state ve meta'yı değiştirmez", async () => {
    const { storage, sock } = await withRealtime((s) =>
      s.setItem("ayse@ornek.com_nexusTheme", "local-keep"),
    );
    const metaBefore = storage.getItem("nexusCloudMeta:u-rt");

    sock.emit("nexus_user_state", {
      record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "record-only",
        updated_at: "2026-12-28T00:00:00Z",
      },
    });
    sock.emit("nexus_user_state", {
      record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "record-and-old",
        updated_at: "2026-12-28T00:00:01Z",
      },
      old_record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "old-remote",
        updated_at: "2026-12-27T00:00:00Z",
      },
    });

    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe("local-keep");
    expect(storage.getItem("nexusCloudMeta:u-rt")).toBe(metaBefore);
  });

  it("operasyon taşımayan device record frame'leri yerel listeyi değiştirmez", async () => {
    const { storage, sock } = await withRealtime((s) =>
      s.setItem(
        "ayse@ornek.com_nexusPairedDevices",
        JSON.stringify([{ id: "lamp-1", name: "Lamba", protocol: "shelly", host: "192.168.1.9" }]),
      ),
    );

    sock.emit("nexus_devices", {
      record: {
        user_id: "u-rt",
        device_id: "plug-2",
        name: "Priz 2",
        protocol: "tapo",
        host: "192.168.1.20",
      },
    });
    sock.emit("nexus_devices", {
      record: {
        user_id: "u-rt",
        device_id: "plug-3",
        name: "Priz 3",
        protocol: "tapo",
        host: "192.168.1.21",
      },
      old_record: { user_id: "u-rt", device_id: "lamp-1" },
    });

    const list = JSON.parse(storage.getItem("ayse@ornek.com_nexusPairedDevices") || "[]");
    expect(list.map((d: { id: string }) => d.id)).toEqual(["lamp-1"]);
  });

  it("capture edilmiş reconnect callback'i explicit stop sonrası socket açamaz", async () => {
    const { cloud, sockets, first: a } = await withSwitchableRealtime();
    const timers = captureReconnectCallbacks();
    try {
      a.close();
      const staleReconnect = timers.callbacks.get(1)!;
      expect(staleReconnect).toBeTypeOf("function");

      cloud.stopRealtime();
      expect(timers.cleared).toContain(1);
      staleReconnect();
      await new Promise((r) => setTimeout(r, 0));

      expect(sockets).toHaveLength(1);
      expect(cloud.realtimeActive()).toBe(false);
    } finally {
      timers.restore();
    }
  });

  it("same-uid replacement'in newer reconnect timer'ını stale callback silemez", async () => {
    const { cloud, sockets, first: a1 } = await withSwitchableRealtime();
    const timers = captureReconnectCallbacks();
    try {
      a1.close();
      const staleReconnect = timers.callbacks.get(1)!;
      cloud.startRealtime();
      await new Promise((r) => setTimeout(r, 0));
      expect(sockets).toHaveLength(2);
      expect(timers.cleared).toContain(1);
      const a2 = sockets[1];
      a2.open();
      a2.close();
      const replacementReconnect = timers.callbacks.get(2)!;
      expect(replacementReconnect).toBeTypeOf("function");

      staleReconnect();
      await new Promise((r) => setTimeout(r, 0));
      expect(sockets).toHaveLength(2);

      replacementReconnect();
      await new Promise((r) => setTimeout(r, 0));
      expect(sockets).toHaveLength(3);
    } finally {
      timers.restore();
    }
  });

  it("cross-user replacement'in reconnect timer'ını stale A callback'i kullanamaz", async () => {
    const { cloud, storage, sockets, first: a } = await withSwitchableRealtime();
    const timers = captureReconnectCallbacks();
    try {
      a.close();
      const staleReconnect = timers.callbacks.get(1)!;
      await cloud.signIn("b@ornek.com", "sifre123");
      storage.setItem("nexusCurrentUser", "b@ornek.com");
      cloud.startRealtime();
      await new Promise((r) => setTimeout(r, 0));
      expect(sockets).toHaveLength(2);
      expect(timers.cleared).toContain(1);
      const b = sockets[1];
      b.open();
      b.close();
      const replacementReconnect = timers.callbacks.get(2)!;

      staleReconnect();
      await new Promise((r) => setTimeout(r, 0));
      expect(sockets).toHaveLength(2);

      replacementReconnect();
      await new Promise((r) => setTimeout(r, 0));
      expect(sockets).toHaveLength(3);
      const b2 = sockets[2];
      b2.open();
      expect(b2.sent[0].payload.config.postgres_changes[0].filter).toBe("user_id=eq.u-b");
    } finally {
      timers.restore();
    }
  });

  it("state type-only ve conflicting operation metadata yazma veya silmeyi yetkilendirmez", async () => {
    const { storage, sock } = await withRealtime();
    const metaSeed = JSON.stringify({ nexusTheme: { h: "keep", t: "2026-12-27T00:00:00Z" } });
    const cases = [
      { type: "UPDATE" },
      { type: "DELETE" },
      { event_type: "UPDATE", type: "DELETE" },
      { event_type: "DELETE", type: "UPDATE" },
    ];
    const observed: unknown[] = [];
    for (const operation of cases) {
      storage.setItem("ayse@ornek.com_nexusTheme", "local-keep");
      storage.setItem("nexusCloudMeta:u-rt", metaSeed);
      sock.emit("nexus_user_state", {
        ...operation,
        record: {
          user_id: "u-rt",
          key: "nexusTheme",
          value: "attack",
          updated_at: "2026-12-28T00:00:00Z",
        },
        old_record: {
          user_id: "u-rt",
          key: "nexusTheme",
          value: "old-remote",
          updated_at: "2026-12-27T00:00:00Z",
        },
      });
      observed.push([
        storage.getItem("ayse@ornek.com_nexusTheme"),
        storage.getItem("nexusCloudMeta:u-rt"),
      ]);
    }
    expect(observed).toEqual(cases.map(() => ["local-keep", metaSeed]));

    sock.emit("nexus_user_state", {
      event_type: "UPDATE",
      type: "UPDATE",
      record: {
        user_id: "u-rt",
        key: "nexusTheme",
        value: "consistent",
        updated_at: "2026-12-28T00:00:00Z",
      },
      old_record: { user_id: "u-rt", key: "nexusTheme", value: "old-remote" },
    });
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe("consistent");
  });

  it("device type-only ve conflicting operation metadata listeyi değiştiremez", async () => {
    const { storage, sock } = await withRealtime();
    const cases = [
      { type: "UPDATE" },
      { type: "DELETE" },
      { event_type: "UPDATE", type: "DELETE" },
      { event_type: "DELETE", type: "UPDATE" },
    ];
    const observed: unknown[] = [];
    for (const operation of cases) {
      storage.setItem(
        "ayse@ornek.com_nexusPairedDevices",
        JSON.stringify([{ id: "lamp-1", name: "Lamba", protocol: "shelly", host: "192.168.1.9" }]),
      );
      sock.emit("nexus_devices", {
        ...operation,
        record: {
          user_id: "u-rt",
          device_id: "plug-2",
          name: "Priz",
          protocol: "tapo",
          host: "192.168.1.20",
        },
        old_record: { user_id: "u-rt", device_id: "lamp-1" },
      });
      const list = JSON.parse(storage.getItem("ayse@ornek.com_nexusPairedDevices") || "[]");
      observed.push(list.map((d: { id: string }) => d.id));
    }
    expect(observed).toEqual(cases.map(() => ["lamp-1"]));

    sock.emit("nexus_devices", {
      event_type: "INSERT",
      type: "INSERT",
      record: {
        user_id: "u-rt",
        device_id: "plug-2",
        name: "Priz",
        protocol: "tapo",
        host: "192.168.1.20",
      },
      old_record: { user_id: "u-rt", device_id: "lamp-1" },
    });
    const list = JSON.parse(storage.getItem("ayse@ornek.com_nexusPairedDevices") || "[]");
    expect(list.map((d: { id: string }) => d.id).sort()).toEqual(["lamp-1", "plug-2"]);
  });

  it("abonelik satırı değişince haklar sunucudan yeniden okunur", async () => {
    const { calls, sock, storage } = await withRealtime();
    sock.emit("nexus_entitlements", {
      event_type: "UPDATE",
      record: { email: "ayse@ornek.com", plan: "Yıllık", status: "active" },
    });
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    expect(calls.some((c) => c.url.includes("nexus_entitlements"))).toBe(true);
    expect(storage.getItem("ayse@ornek.com_nexusPlusPlan")).toBe("Yıllık");
  });

  it("çıkış yapınca soket kapatılır ve yeniden bağlanma planı kalmaz", async () => {
    const { cloud, sock, sockets } = await withRealtime();
    await cloud.signOut();
    expect(sock.closed).toBe(1);
    expect(cloud.realtimeActive()).toBe(false);
    expect(sockets.length).toBe(1);
  });

  it("pending varken realtime soketi açılmaz", async () => {
    const { sockets } = await withRealtime((storage) => storage.setItem("nexusMfaPending", "1"));
    expect(sockets).toHaveLength(0);
  });

  it("signOut session() continuation'ın eski soket açmasını generation ile engeller", async () => {
    let constructed = 0;
    class CountingSocket extends FakeSocket {
      constructor(url: string) {
        super(url);
        constructed++;
      }
    }
    const { cloud } = load({
      config: RT_CONFIG,
      user: "ayse@ornek.com",
      handler: rtHandler,
      WebSocket: CountingSocket,
    });
    await cloud.signIn("ayse@ornek.com", "sifre123");

    cloud.startRealtime();
    await cloud.signOut();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(constructed).toBe(0);
    expect(cloud.realtimeActive()).toBe(false);
  });

  it("cross-tab session ve assurance olayları soketi kapatır ve REST bariyerini kurar", async () => {
    const sessionTab = await withRealtime(undefined, true);
    expect(sessionTab.cloud.realtimeActive()).toBe(true);
    sessionTab.emitWindow("storage", {
      key: "ayse@ornek.com_nexusCloudSession",
      newValue: null,
    });
    expect(sessionTab.sock.closed).toBe(1);
    expect(sessionTab.cloud.realtimeActive()).toBe(false);
    expect(sessionTab.storage.getItem("nexusMfaAssuredToken")).toBeNull();
    await expect(sessionTab.cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });

    const assuranceTab = await withRealtime(undefined, true);
    expect(assuranceTab.cloud.realtimeActive()).toBe(true);
    assuranceTab.storage.removeItem("nexusMfaAssuredToken");
    assuranceTab.emitWindow("storage", {
      key: "nexusMfaAssuredToken",
      newValue: null,
    });
    expect(assuranceTab.sock.closed).toBe(1);
    expect(assuranceTab.cloud.realtimeActive()).toBe(false);
    await expect(assuranceTab.cloud.syncAll()).rejects.toMatchObject({ code: "mfa_required" });
  });

  it("realtime MFA/assurance satırlarını yerelde ASLA uygulamaz", async () => {
    const { storage, sock } = await withRealtime();
    const assured = storage.getItem("nexusMfaAssuredToken");
    for (const key of [
      "nexusMfaAssuredToken",
      "nexusMfaPending",
      "nexusMfaEnrolled",
      "nexusSessionAal",
    ]) {
      sock.emit("nexus_user_state", {
        event_type: "UPDATE",
        record: { user_id: "u-rt", key, value: "attacker", updated_at: "2026-12-28T00:00:00Z" },
      });
    }
    expect(storage.getItem("nexusMfaAssuredToken")).toBe(assured);
    expect(storage.getItem("nexusMfaPending")).toBeNull();
    expect(storage.getItem("ayse@ornek.com_nexusMfaAssuredToken")).toBeNull();
    expect(storage.getItem("ayse@ornek.com_nexusMfaPending")).toBeNull();
  });

  it("bilinmeyen tablo ve bozuk mesaj sessizce yutulur (senkron yoklama ile sürer)", async () => {
    const { sock, storage } = await withRealtime();
    sock.onmessage!({ data: "bu json değil" });
    sock.onmessage!({
      data: JSON.stringify({
        topic: "realtime:baska-kanal",
        event: "postgres_changes",
        payload: {
          data: { table: "nexus_user_state", record: { key: "nexusTheme", value: "kurcalama" } },
        },
      }),
    });
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe(null);
    sock.emit("bilinen_tablo", { record: { key: "nexusTheme", value: "kurcalama" } });
    expect(storage.getItem("ayse@ornek.com_nexusTheme")).toBe(null);
  });
});

/* Google ile açılan hesapta şifre yoktur: changePassword o hesapta aşılamaz bir duvar
   olurdu. passwordStatus durumu sunucudan okunur, setPasswordWithSession ilk şifreyi
   mevcut şifre sormadan yazar. */
describe("şifresiz (Google) hesap: ilk şifre akışı", () => {
  /** { status, body } biçiminde gelirse ham HTTP yanıtıdır; değilse kullanıcı gövdesi. */
  function isHttpResult(value: unknown): value is { status: number; body?: unknown } {
    return !!value && typeof value === "object" && "status" in (value as Record<string, unknown>);
  }

  /** Oturumu olan bir ortam kurar; GET /auth/v1/user yanıtı `user` olur. */
  function signedIn(user: unknown) {
    return load({
      config: CONFIG,
      user: "ayse@ornek.com",
      handler: (call) => {
        if (call.url.includes("grant_type=password")) {
          return {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "ayse@ornek.com" },
          };
        }
        if (call.method === "GET" && call.url.endsWith("/auth/v1/user")) {
          return isHttpResult(user) ? user : { body: user };
        }
        return { body: {} };
      },
    });
  }

  async function withSession(user: unknown) {
    const env = signedIn(user);
    await env.cloud.signIn("ayse@ornek.com", "parola-123");
    const before = env.calls.length;
    return { ...env, requestCount: () => env.calls.length - before };
  }

  it("yalnız dış sağlayıcı kimliği varsa durum oauth", async () => {
    const { cloud, calls, requestCount } = await withSession({
      id: "u1",
      identities: [{ provider: "google", identity_id: "sub-1" }],
    });
    await expect(cloud.passwordStatus()).resolves.toBe("oauth");
    const probe = calls[calls.length - 1];
    expect(probe.method).toBe("GET");
    expect(probe.url.endsWith("/auth/v1/user")).toBe(true);
    expect(probe.headers.Authorization).toBe("Bearer tok-1");
    expect(requestCount()).toBe(1);
  });

  it("e-posta kimliği varsa şifre vardır: durum password", async () => {
    const { cloud } = await withSession({
      id: "u1",
      identities: [{ provider: "email" }, { provider: "google" }],
    });
    await expect(cloud.passwordStatus()).resolves.toBe("password");
  });

  it("identities alanı hiç gelmezse app_metadata.provider'a bakılır", async () => {
    const a = await withSession({ id: "u1", app_metadata: { provider: "google" } });
    await expect(a.cloud.passwordStatus()).resolves.toBe("oauth");
    const b = await withSession({ id: "u1", app_metadata: { provider: "email" } });
    await expect(b.cloud.passwordStatus()).resolves.toBe("password");
  });

  it("kimlik listesi boşsa tahmin edilmez: unknown (eski akışa düşer)", async () => {
    const { cloud } = await withSession({ id: "u1", identities: [] });
    await expect(cloud.passwordStatus()).resolves.toBe("unknown");
  });

  it("oturum yokken ağa çıkılmaz, durum unknown", async () => {
    const { cloud, calls } = load({ config: CONFIG, user: "ayse@ornek.com" });
    await expect(cloud.passwordStatus()).resolves.toBe("unknown");
    expect(calls).toEqual([]);
  });

  it("sunucu hatasında durum unknown: kullanıcı yanlış akışa itilmez", async () => {
    const { cloud } = await withSession({ status: 500, body: { msg: "geçici hata" } });
    await expect(cloud.passwordStatus()).resolves.toBe("unknown");
  });

  it("ilk şifre mevcut şifre sorulmadan PUT /auth/v1/user ile yazılır", async () => {
    const { cloud, calls } = await withSession({ id: "u1", identities: [{ provider: "google" }] });
    const before = calls.length;
    await cloud.setPasswordWithSession("yeni-sifre-1");
    const write = calls
      .slice(before)
      .find((c) => c.method === "PUT" && c.url.endsWith("/auth/v1/user"));
    expect(write).toBeTruthy();
    expect(JSON.parse(String(write?.body))).toEqual({ password: "yeni-sifre-1" });
    expect(write?.headers.Authorization).toBe("Bearer tok-1");
    // Eski akışın "mevcut şifre" doğrulaması (grant_type=password) hiç çağrılmadı.
    expect(calls.slice(before).some((c) => c.url.includes("grant_type=password"))).toBe(false);
  });

  it("oturum yokken ilk şifre yazılamaz", async () => {
    const { cloud, calls } = load({ config: CONFIG, user: "ayse@ornek.com" });
    await expect(cloud.setPasswordWithSession("yeni-sifre-1")).rejects.toThrow("oturum yok");
    expect(calls).toEqual([]);
  });

  it("AAL2 reddi arayüzü kurtarma mektubuna yönlendirir", async () => {
    const src = ["nexus-account-security.html", "nexus-account-security-page.js"]
      .map((file) => readFileSync(join(REPO_ROOT, "src", "app", file), "utf8"))
      .join("\n");
    expect(src).toContain("setPasswordWithSession(next)");
    expect(src).toContain("passwordStatus()");
    expect(src).toContain("cloud.recover(email)");
    // Şifresiz hesapta "mevcut şifre" alanı gösterilmez, doğrulaması da istenmez.
    // Tırnak/boşluk stili biçimlendiriciye ait bir ayrıntı: ham metin aramak,
    // kod doğruyken testi kırmızıya düşürüyordu (prettier tek tırnağı çift yaptı).
    expect(src).toMatch(/current\.classList\.toggle\(\s*['"]hidden['"]\s*,\s*oauth\s*\)/);
    expect(src).toContain("if (!pwOauth() && !current) return fail");
    // Belirledikten sonra yerel kasa da yazılır: çevrimdışı giriş başka türlü imkânsız.
    expect(src).toContain("nexusLocalPassword.set(owner, next)");
    expect(src).toMatch(/nexusSetItem\(\s*['"]nexusPasswordSet['"]\s*,\s*['"]1['"]\s*\)/);
  });

  it("oturum başlığı faktör ve şifre çağrılarına gerçekten gidiyor", async () => {
    // cloud-sync.js içinde iki aynı adlı authHeader bildirimi vardı; tek kapsamdaki son
    // ad kazanıyor, senkron çağrılar başlık yerine Promise gönderdiği için Authorization
    // düşüyordu. Bu tarama o sınıf hatayı bir daha barındırmaz.
    const src = readFileSync(join(REPO_ROOT, "src", "app", "cloud-sync.js"), "utf8");
    const names = [...src.matchAll(/^ {2}function\s+([A-Za-z0-9_$]+)\s*\(/gm)].map((m) => m[1]);
    const doubled = names.filter((n, i) => names.indexOf(n) !== i);
    expect(doubled).toEqual([]);
    expect(names.length).toBeGreaterThan(60);

    const { cloud, calls } = await withSession({ id: "u1", identities: [{ provider: "google" }] });
    await cloud.listFactors();
    // Faktör listesi GoTrue'da kullanıcı kaydından okunur: GET /auth/v1/user (başlık yine oturum belirteci)
    const factors = [...calls]
      .reverse()
      .find((c) => c.method === "GET" && c.url.endsWith("/auth/v1/user"));
    expect(factors?.headers.Authorization).toBe("Bearer tok-1");
    await cloud.setPasswordWithSession("yeni-sifre-1");
    const write = [...calls]
      .reverse()
      .find((c) => c.method === "PUT" && c.url.endsWith("/auth/v1/user"));
    expect(write?.headers.Authorization).toBe("Bearer tok-1");
  });

  it("yeni metinlerin İngilizce karşılığı sözlükte var", () => {
    const dict = readFileSync(join(REPO_ROOT, "src", "app", "lang-en.js"), "utf8");
    const screen = ["nexus-account-security.html", "nexus-account-security-page.js"]
      .map((file) => readFileSync(join(REPO_ROOT, "src", "app", file), "utf8"))
      .join("\n");
    const added = [
      "Şifre Belirle",
      "Bu hesapta henüz şifre yok",
      "Şifren belirlendi ✓",
      "Şifre belirleme bağlantısını e-postama gönder",
      "Bu işlem ek doğrulama istiyor. Aşağıdan şifre belirleme bağlantısı isteyebilirsin.",
      "Şifre belirleme bağlantısı e-postana gönderildi ✓",
    ];
    for (const key of added) {
      expect(screen).toContain(key);
      expect(dict).toContain(`"${key}":`);
    }
  });
});

describe("V2 owner-schema pure helpers (live path kapalı)", () => {
  const image = (key: string, value: string | null) => ({ key, value });
  const sha256 = (value: string) => createHash("sha256").update(value, "utf8").digest("hex");
  const projectionFixture = (api: any, sourceKey = "a@b.co_k", value = "TOP-SECRET-VALUE") => {
    const planned = api.planStateV2Copy("u-long", "quietEnabled", sourceKey, value, null);
    const operation = planned.operation;
    const copyProof = api.verifyStateV2Copy(
      operation,
      image(sourceKey, value),
      image(operation.targetKey, value),
    );
    return {
      operation,
      copyProof,
      input: {
        operation,
        copyProof,
        sourceImage: image(sourceKey, null),
        targetImage: image(operation.targetKey, value),
        journalImage: image(operation.journalKey, operation.journalValue),
      },
    };
  };

  it("UID ve logical key için kanonik UTF-8 hex codec round-trip yapar", () => {
    const api = load({ config: null }).cloud._internal;
    const full = api.stateV2Key("u-1", "quiet_Enabled:✓");

    expect(api.stateV2Key("u", "k")).toBe("nexusStateV2:75:6b");
    expect(api.parseStateV2Key(full)).toEqual({ uid: "u-1", key: "quiet_Enabled:✓" });
    expect(api.stateV2Key("", "k")).toBeNull();
    expect(api.stateV2Key("u", "")).toBeNull();
    expect(api.stateV2Key("u", "x".repeat(121))).toBeNull();
    expect(api.stateV2Key("\uD800", "k")).toBeNull();
    expect(api.stateV2Key("u", "\uDC00")).toBeNull();
    const astral = api.stateV2Key("u\uD800\uDC00", "k");
    expect(api.parseStateV2Key(astral)).toEqual({ uid: "u\uD800\uDC00", key: "k" });
  });

  it("V2 parser bozuk, non-canonical ve invalid UTF-8 anahtarları reddeder", () => {
    const api = load({ config: null }).cloud._internal;
    const valid = api.stateV2Key("u", "k");

    expect(valid).toBe("nexusStateV2:75:6b");
    expect(api.parseStateV2Key(valid.toUpperCase())).toBeNull();
    expect(api.parseStateV2Key("nexusStateV2:75:6")).toBeNull();
    expect(api.parseStateV2Key("nexusStateV2:75:6b:00")).toBeNull();
    expect(api.parseStateV2Key("nexusStateV2:75:c328")).toBeNull();
    expect(api.parseStateV2Key("a@b.co_nexusTheme")).toBeNull();
  });

  it("V2 logical key sınırı PostgreSQL char_length gibi Unicode code point sayar", () => {
    const api = load({ config: null }).cloud._internal;
    const astral = "\uD83D\uDE00";
    const key120 = astral.repeat(120);
    const full = api.stateV2Key("u", key120);

    expect(full).not.toBeNull();
    expect(api.parseStateV2Key(full)).toEqual({ uid: "u", key: key120 });
    expect(api.stateV2Key("u", astral.repeat(121))).toBeNull();
  });

  it("V2 copy değeri 600000 code point sınırını journal oluşmadan uygular", () => {
    const api = load({ config: null }).cloud._internal;
    const atLimit = api.planStateV2Copy("u", "k", "a@b.co_k", "x".repeat(600000), null);
    const overLimit = api.planStateV2Copy("u", "k", "a@b.co_k", "x".repeat(600001), null);

    expect(atLimit.ok).toBe(true);
    expect(overLimit.ok).toBe(false);
    expect(overLimit.code).toBe("value_too_large");
  });

  it("V2 UID limiti TextEncoder tahsisinden önce reddeder", () => {
    const api = load({ config: null }).cloud._internal;
    const globals = globalThis as Record<string, unknown>;
    const originalEncoder = globals.TextEncoder;
    let encoderCalls = 0;
    let result: unknown;
    let thrown: unknown;

    try {
      globals.TextEncoder = class {
        constructor() {
          encoderCalls++;
          throw new Error("unexpected TextEncoder allocation");
        }
      };
      try {
        result = api.stateV2Key("uid", "k", { maxUidCodePoints: 2 });
      } catch (error) {
        thrown = error;
      }
    } finally {
      globals.TextEncoder = originalEncoder;
    }

    expect(thrown).toBeUndefined();
    expect(encoderCalls).toBe(0);
    expect(result).toBeNull();
  });

  it("V2 parser physical-key limiti decoder ve byte tahsisinden önce reddeder", () => {
    const api = load({ config: null }).cloud._internal;
    const globals = globalThis as Record<string, unknown>;
    const originalDecoder = globals.TextDecoder;
    const originalBytes = globals.Uint8Array;
    let decoderCalls = 0;
    let byteCalls = 0;
    let result: unknown;
    let thrown: unknown;

    try {
      globals.TextDecoder = class {
        constructor() {
          decoderCalls++;
          throw new Error("unexpected TextDecoder allocation");
        }
      };
      globals.Uint8Array = class {
        constructor() {
          byteCalls++;
          throw new Error("unexpected Uint8Array allocation");
        }
      };
      try {
        result = api.parseStateV2Key("nexusStateV2:75:6b", { maxPhysicalKeyLength: 8 });
      } catch (error) {
        thrown = error;
      }
    } finally {
      globals.TextDecoder = originalDecoder;
      globals.Uint8Array = originalBytes;
    }

    expect(thrown).toBeUndefined();
    expect(decoderCalls).toBe(0);
    expect(byteCalls).toBe(0);
    expect(result).toBeNull();
  });

  it("V2 journal-key limiti JSON serialization öncesi reddeder", () => {
    const api = load({ config: null }).cloud._internal;
    const originalStringify = JSON.stringify;
    let serializeCalls = 0;
    let result: any;
    let thrown: unknown;

    try {
      JSON.stringify = (() => {
        serializeCalls++;
        throw new Error("unexpected JSON serialization");
      }) as typeof JSON.stringify;
      try {
        result = api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, {
          maxJournalKeyLength: 4,
        });
      } catch (error) {
        thrown = error;
      }
    } finally {
      JSON.stringify = originalStringify;
    }

    expect(thrown).toBeUndefined();
    expect(serializeCalls).toBe(0);
    expect(result).toEqual({ ok: false, code: "key_too_large" });
  });

  it("V2 limit profili exact boundary'leri korur ve repository maksimumlarını gevşetemez", () => {
    const api = load({ config: null }).cloud._internal;
    const full = api.stateV2Key("uid", "k", { maxUidCodePoints: 3 });

    expect(full).not.toBeNull();
    expect(
      api.parseStateV2Key(full, { maxUidCodePoints: 3, maxPhysicalKeyLength: full.length }),
    ).toEqual({ uid: "uid", key: "k" });
    expect(api.parseStateV2Key(full, { maxPhysicalKeyLength: full.length - 1 })).toBeNull();
    expect(api.stateV2Key("u", "x".repeat(121), { maxLogicalKeyCodePoints: 1000 })).toBeNull();

    const unlimited = api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null);
    const journalLength = unlimited.operation.journalKey.length;
    expect(
      api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, {
        maxJournalKeyLength: journalLength,
      }).ok,
    ).toBe(true);
    expect(
      api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, {
        maxJournalKeyLength: journalLength - 1,
      }),
    ).toEqual({ ok: false, code: "key_too_large" });
    expect(
      api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, { maxSourceKeyLength: 3 }),
    ).toEqual({ ok: false, code: "key_too_large" });
    expect(
      api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, { maxValueCodePoints: 5 }).ok,
    ).toBe(true);
    expect(
      api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, { maxValueCodePoints: 4 }),
    ).toEqual({ ok: false, code: "value_too_large" });
    const overRepositoryValue = api.planStateV2Copy(
      "u",
      "k",
      "a@b.co_k",
      "x".repeat(600001),
      null,
      { maxValueCodePoints: 700000 },
    );
    expect(overRepositoryValue.ok).toBe(false);
    expect(overRepositoryValue.code).toBe("value_too_large");
  });

  it("V2 invalid limit profilleri ve verifier limit bypassı fail-closed kalır", () => {
    const api = load({ config: null }).cloud._internal;

    expect(api.stateV2Key("u", "k", { maxUidCodePoints: -1 })).toBeNull();
    expect(
      api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, { maxValueCodePoints: 1.5 }),
    ).toEqual({ ok: false, code: "invalid_limits" });
    expect(api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, { unknownLimit: 1 })).toEqual({
      ok: false,
      code: "invalid_limits",
    });

    const planned = api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null, {
      maxValueCodePoints: 5,
    });
    const operation = planned.operation;
    const source = image(operation.sourceKey, "VALUE");
    const target = image(operation.targetKey, "VALUE");
    expect(api.verifyStateV2Copy(operation, source, target, { maxValueCodePoints: 5 }).ok).toBe(
      true,
    );
    expect(api.verifyStateV2Copy(operation, source, target, { maxValueCodePoints: 4 })).toEqual({
      ok: false,
      code: "value_too_large",
    });
  });

  it("V1 aday enumerate reverse-parse belirsizliğini tam olarak gösterir", () => {
    const api = load({ config: null }).cloud._internal;

    expect(api.stateV1KeyCandidates("a@b.co_nexusnotif_quietEnabled")).toEqual([
      { owner: "a@b.co", key: "nexusnotif_quietEnabled" },
      { owner: "a@b.co_nexusnotif", key: "quietEnabled" },
    ]);
    expect(api.stateV1KeyCandidates("a@b.co_nexusTheme")).toEqual([
      { owner: "a@b.co", key: "nexusTheme" },
    ]);
    expect(api.stateV1KeyCandidates("_leading")).toEqual([]);
  });

  it("copy readback ve tombstone transitionı exact image ister", () => {
    const api = load({ config: null }).cloud._internal;
    const planned = api.planStateV2Copy(
      "u-long",
      "quietEnabled",
      "a@b.co_nexusnotif_quietEnabled",
      "LOCAL-KEEP",
      null,
    );
    expect(planned.ok).toBe(true);
    const operation = planned.operation;
    const copied = api.verifyStateV2Copy(
      operation,
      image(operation.sourceKey, "LOCAL-KEEP"),
      image(operation.targetKey, "LOCAL-KEEP"),
    );

    expect(copied).toMatchObject({
      ok: true,
      code: "readback_ok",
      targetKey: operation.targetKey,
      sourceBefore: "LOCAL-KEEP",
      journalValue: operation.journalValue,
    });
    expect(
      api.verifyStateV2Tombstone(
        operation,
        copied,
        image(operation.sourceKey, null),
        image(operation.targetKey, "LOCAL-KEEP"),
        image(operation.journalKey, operation.journalValue),
      ),
    ).toEqual({ ok: true, code: "tombstoned" });
  });

  it("journal response-first source, target, readback ve tombstone çatışmalarını reddeder", () => {
    const api = load({ config: null }).cloud._internal;
    const planned = api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", null);
    const operation = planned.operation;
    const copied = api.verifyStateV2Copy(
      operation,
      image(operation.sourceKey, "VALUE"),
      image(operation.targetKey, "VALUE"),
    );

    expect(api.planStateV2Copy("u", "k", "a@b.co_k", "VALUE", "OTHER")).toEqual({
      ok: false,
      code: "target_conflict",
    });
    expect(
      api.verifyStateV2Copy(
        operation,
        image(operation.sourceKey, "NEWER"),
        image(operation.targetKey, "VALUE"),
      ),
    ).toEqual({ ok: false, code: "source_conflict" });
    expect(
      api.verifyStateV2Copy(
        operation,
        image("wrong-source", "VALUE"),
        image(operation.targetKey, "VALUE"),
      ),
    ).toEqual({ ok: false, code: "source_conflict" });
    expect(
      api.verifyStateV2Copy(
        operation,
        image(operation.sourceKey, "VALUE"),
        image(operation.targetKey, "WRONG"),
      ),
    ).toEqual({ ok: false, code: "readback_mismatch" });
    expect(
      api.verifyStateV2Copy(
        operation,
        image(operation.sourceKey, "VALUE"),
        image("wrong-target", "VALUE"),
      ),
    ).toEqual({ ok: false, code: "readback_mismatch" });
    expect(
      api.verifyStateV2Tombstone(
        operation,
        copied,
        image(operation.sourceKey, "VALUE"),
        image(operation.targetKey, "VALUE"),
        image(operation.journalKey, operation.journalValue),
      ),
    ).toEqual({ ok: false, code: "source_conflict" });
    expect(
      api.verifyStateV2Tombstone(
        operation,
        copied,
        image("wrong-source", null),
        image(operation.targetKey, "VALUE"),
        image(operation.journalKey, operation.journalValue),
      ),
    ).toEqual({ ok: false, code: "source_conflict" });
    expect(
      api.verifyStateV2Tombstone(
        operation,
        copied,
        image(operation.sourceKey, null),
        image(operation.targetKey, "VALUE"),
        image(operation.journalKey, "FORGED"),
      ),
    ).toEqual({ ok: false, code: "journal_mismatch" });
    expect(
      api.verifyStateV2Tombstone(
        operation,
        copied,
        image(operation.sourceKey, null),
        image(operation.targetKey, "VALUE"),
        image("wrong-journal", operation.journalValue),
      ),
    ).toEqual({ ok: false, code: "journal_mismatch" });
    const other = api.planStateV2Copy("u", "other", "a@b.co_other", "OTHER", null).operation;
    const otherProof = api.verifyStateV2Copy(
      other,
      image(other.sourceKey, "OTHER"),
      image(other.targetKey, "OTHER"),
    );
    expect(
      api.verifyStateV2Tombstone(
        operation,
        otherProof,
        image(operation.sourceKey, null),
        image(operation.targetKey, "VALUE"),
        image(operation.journalKey, operation.journalValue),
      ),
    ).toEqual({ ok: false, code: "copy_unproven" });
  });

  it("post-commit projector limit profili default'u korur ve exact boundary'leri uygular", async () => {
    const api = load({ config: null }).cloud._internal;
    const { operation, input } = projectionFixture(api);
    const canonicalInputs: string[] = [];
    const digest = (value: string) => {
      canonicalInputs.push(value);
      return sha256(value);
    };
    const defaultResult = await api.projectStateV2CommittedReceipt(input, digest);
    const undefinedResult = await api.projectStateV2CommittedReceipt(input, digest, undefined);
    const explicitDefaultResult = await api.projectStateV2CommittedReceipt(input, digest, {
      maxLogicalKeyCodePoints: 120,
      maxValueCodePoints: 600000,
    });

    expect(defaultResult).toMatchObject({ ok: true, code: "projection_ready" });
    expect(undefinedResult).toEqual(defaultResult);
    expect(explicitDefaultResult).toEqual(defaultResult);
    expect(new Set(canonicalInputs).size).toBe(1);

    const exactLimits = {
      maxUidCodePoints: operation.uid.length,
      maxLogicalKeyCodePoints: operation.key.length,
      maxValueCodePoints: operation.sourceBefore.length,
      maxSourceKeyLength: operation.sourceKey.length,
      maxPhysicalKeyLength: operation.targetKey.length,
      maxJournalKeyLength: operation.journalKey.length,
    };
    expect(await api.projectStateV2CommittedReceipt(input, digest, exactLimits)).toEqual(
      defaultResult,
    );
    expect(canonicalInputs).toHaveLength(4);

    const cases = [
      ["maxUidCodePoints", "key_too_large"],
      ["maxLogicalKeyCodePoints", "key_too_large"],
      ["maxValueCodePoints", "value_too_large"],
      ["maxSourceKeyLength", "key_too_large"],
      ["maxPhysicalKeyLength", "key_too_large"],
      ["maxJournalKeyLength", "key_too_large"],
    ] as const;
    for (const [name, code] of cases) {
      let digestCalls = 0;
      const result = await api.projectStateV2CommittedReceipt(
        input,
        () => {
          digestCalls++;
          return "a".repeat(64);
        },
        { ...exactLimits, [name]: exactLimits[name] - 1 },
      );
      expect(result, name).toEqual({ ok: false, code });
      expect(digestCalls, name).toBe(0);
    }
  });

  it("post-commit projector limit profili önceliği ve repository clampleri fail-closed", async () => {
    const api = load({ config: null }).cloud._internal;
    const { operation, input } = projectionFixture(api);
    const invalidProfiles: unknown[] = [
      null,
      [],
      { unknownLimit: 1 },
      { maxValueCodePoints: -1 },
      { maxValueCodePoints: 1.5 },
      { maxValueCodePoints: NaN },
      { maxValueCodePoints: Infinity },
    ];
    for (const limits of invalidProfiles) {
      let digestCalls = 0;
      const result = await api.projectStateV2CommittedReceipt(
        input,
        () => {
          digestCalls++;
          return "a".repeat(64);
        },
        limits,
      );
      expect(result).toEqual({ ok: false, code: "invalid_limits" });
      expect(digestCalls).toBe(0);
    }

    let precedenceDigestCalls = 0;
    const precedenceDigest = () => {
      precedenceDigestCalls++;
      return "a".repeat(64);
    };
    expect(
      await api.projectStateV2CommittedReceipt(
        { operation, copyProof: input.copyProof },
        precedenceDigest,
        { unknownLimit: 1 },
      ),
    ).toEqual({ ok: false, code: "invalid_input" });
    expect(
      await api.projectStateV2CommittedReceipt(
        { ...input, operation: { ...operation, sourceBefore: null } },
        precedenceDigest,
        { unknownLimit: 1 },
      ),
    ).toEqual({ ok: false, code: "invalid_limits" });
    expect(await api.projectStateV2CommittedReceipt(input, null, { unknownLimit: 1 })).toEqual({
      ok: false,
      code: "invalid_limits",
    });
    expect(precedenceDigestCalls).toBe(0);

    const hex = (value: string) =>
      Array.from(new TextEncoder().encode(value), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
    const rebuilt = (key: string, value: string) => {
      const targetKey = `nexusStateV2:${hex(operation.uid)}:${hex(key)}`;
      const journalKey = `nexusStateV2Journal:${targetKey.slice("nexusStateV2:".length)}`;
      const nextOperation = {
        ...operation,
        key,
        sourceBefore: value,
        targetKey,
        journalKey,
        journalValue: JSON.stringify({
          v: 2,
          uid: operation.uid,
          key,
          sourceKey: operation.sourceKey,
          targetKey,
          sourceBefore: value,
          targetBefore: operation.targetBefore,
        }),
      };
      return {
        operation: nextOperation,
        copyProof: {
          ...input.copyProof,
          targetKey,
          sourceBefore: value,
          journalValue: nextOperation.journalValue,
        },
        sourceImage: image(operation.sourceKey, null),
        targetImage: image(targetKey, value),
        journalImage: image(journalKey, nextOperation.journalValue),
      };
    };
    const overRepositoryCases = [
      [
        rebuilt("x".repeat(121), operation.sourceBefore),
        { maxLogicalKeyCodePoints: 1000 },
        "key_too_large",
      ],
      [
        rebuilt(operation.key, "x".repeat(600001)),
        { maxValueCodePoints: 700000 },
        "value_too_large",
      ],
    ] as const;
    const missedRepositoryClamps: Array<{
      code: string;
      result: unknown;
      digestCalls: number;
    }> = [];
    for (const [fixture, limits, code] of overRepositoryCases) {
      let digestCalls = 0;
      const result = await api.projectStateV2CommittedReceipt(
        fixture,
        () => {
          digestCalls++;
          return "a".repeat(64);
        },
        limits,
      );
      if (result.ok !== false || result.code !== code || digestCalls !== 0) {
        missedRepositoryClamps.push({ code, result, digestCalls });
      }
    }
    expect(missedRepositoryClamps).toEqual([]);
  });

  it("post-commit projector limit reddi allocation ve digest öncesi durur", async () => {
    const api = load({ config: null }).cloud._internal;
    const { operation, input } = projectionFixture(api);
    const globals = globalThis as Record<string, unknown>;
    const originalEncoder = globals.TextEncoder;
    let encoderCalls = 0;
    let encoderDigestCalls = 0;
    let uidResult: unknown;
    let physicalResult: unknown;
    let encoderThrown: unknown;
    const encoderDigest = () => {
      encoderDigestCalls++;
      return "a".repeat(64);
    };

    try {
      globals.TextEncoder = class {
        constructor() {
          encoderCalls++;
          throw new Error("unexpected TextEncoder allocation");
        }
      };
      try {
        uidResult = await api.projectStateV2CommittedReceipt(input, encoderDigest, {
          maxUidCodePoints: operation.uid.length - 1,
        });
        physicalResult = await api.projectStateV2CommittedReceipt(input, encoderDigest, {
          maxPhysicalKeyLength: operation.targetKey.length - 1,
        });
      } catch (error) {
        encoderThrown = error;
      }
    } finally {
      globals.TextEncoder = originalEncoder;
    }

    expect(encoderThrown).toBeUndefined();
    expect(uidResult).toEqual({ ok: false, code: "key_too_large" });
    expect(physicalResult).toEqual({ ok: false, code: "key_too_large" });
    expect(encoderCalls).toBe(0);
    expect(encoderDigestCalls).toBe(0);

    const originalStringify = JSON.stringify;
    let serializeCalls = 0;
    let jsonDigestCalls = 0;
    let invalidResult: unknown;
    let journalResult: unknown;
    let jsonThrown: unknown;
    const jsonDigest = () => {
      jsonDigestCalls++;
      return "a".repeat(64);
    };
    try {
      JSON.stringify = (() => {
        serializeCalls++;
        throw new Error("unexpected JSON serialization");
      }) as typeof JSON.stringify;
      try {
        invalidResult = await api.projectStateV2CommittedReceipt(input, jsonDigest, {
          unknownLimit: 1,
        });
        journalResult = await api.projectStateV2CommittedReceipt(input, jsonDigest, {
          maxJournalKeyLength: operation.journalKey.length - 1,
        });
      } catch (error) {
        jsonThrown = error;
      }
    } finally {
      JSON.stringify = originalStringify;
    }

    expect(jsonThrown).toBeUndefined();
    expect(invalidResult).toEqual({ ok: false, code: "invalid_limits" });
    expect(journalResult).toEqual({ ok: false, code: "key_too_large" });
    expect(serializeCalls).toBe(0);
    expect(jsonDigestCalls).toBe(0);
  });

  it("post-commit projector verified tuple için yalnızca hash receipt üretir", async () => {
    const api = load({ config: null }).cloud._internal;
    const { operation, input } = projectionFixture(api);
    let canonicalInput = "";
    const result = await api.projectStateV2CommittedReceipt(input, (value: string) => {
      canonicalInput = value;
      return sha256(value);
    });
    const expectedCanonical = JSON.stringify([
      "nexusStateV2ProjectionProbe.v1",
      operation.journalKey,
      operation.journalValue,
      [input.sourceImage.key, input.sourceImage.value],
      [input.targetImage.key, input.targetImage.value],
      [input.journalImage.key, input.journalImage.value],
    ]);

    expect(sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(canonicalInput).toBe(expectedCanonical);
    expect(result).toEqual({
      ok: true,
      code: "projection_ready",
      receipt: {
        format: "nexusStateV2ProjectionProbe.v1",
        operationHash: sha256(expectedCanonical),
      },
    });
    expect(Object.keys(result.receipt).sort()).toEqual(["format", "operationHash"]);
    const serialized = JSON.stringify(result);
    for (const raw of [
      "TOP-SECRET-VALUE",
      "a@b.co_k",
      "u-long",
      "quietEnabled",
      operation.journalValue,
      "sourceBefore",
      "targetBefore",
      "journalValue",
      "copyProof",
    ]) {
      expect(serialized.includes(raw)).toBe(false);
    }
    expect(
      api.verifyStateV2Tombstone(
        operation,
        result.receipt,
        input.sourceImage,
        input.targetImage,
        input.journalImage,
      ),
    ).toEqual({ ok: false, code: "copy_unproven" });
  });

  it("post-commit projector readback_ok veya eksik image'i final kanıt saymaz", async () => {
    const api = load({ config: null }).cloud._internal;
    const { operation, copyProof, input } = projectionFixture(api);
    let digestCalls = 0;
    const digest = () => {
      digestCalls++;
      return "a".repeat(64);
    };

    expect(await api.projectStateV2CommittedReceipt({ operation, copyProof }, digest)).toEqual({
      ok: false,
      code: "invalid_input",
    });
    expect(
      await api.projectStateV2CommittedReceipt(
        { ...input, sourceImage: image(input.sourceImage.key, "TOP-SECRET-VALUE") },
        digest,
      ),
    ).toEqual({ ok: false, code: "source_conflict" });
    expect(
      await api.projectStateV2CommittedReceipt(
        { ...input, targetImage: { key: input.targetImage.key, value: 7 } },
        digest,
      ),
    ).toEqual({ ok: false, code: "invalid_input" });
    expect(digestCalls).toBe(0);
  });

  it("post-commit projector forged ve cross-operation proofları digest öncesi reddeder", async () => {
    const api = load({ config: null }).cloud._internal;
    const fixture = projectionFixture(api);
    let digestCalls = 0;
    const digest = () => {
      digestCalls++;
      return "a".repeat(64);
    };

    expect(
      await api.projectStateV2CommittedReceipt(
        { ...fixture.input, copyProof: { ok: true, code: "tombstoned" } },
        digest,
      ),
    ).toEqual({ ok: false, code: "copy_unproven" });
    expect(
      await api.projectStateV2CommittedReceipt(
        {
          ...fixture.input,
          copyProof: { ...fixture.copyProof, journalValue: "FORGED" },
        },
        digest,
      ),
    ).toEqual({ ok: false, code: "copy_unproven" });
    expect(
      await api.projectStateV2CommittedReceipt(
        {
          ...fixture.input,
          operation: { ...fixture.operation, journalValue: "FORGED" },
        },
        digest,
      ),
    ).toEqual({ ok: false, code: "invalid_operation" });

    const first = projectionFixture(api, "first@owner_k", "FIRST-VALUE");
    const second = projectionFixture(api, "second@owner_k", "SECOND-VALUE");
    expect(first.operation.targetKey).toBe(second.operation.targetKey);
    const firstResult = await api.projectStateV2CommittedReceipt(first.input, sha256);
    const secondResult = await api.projectStateV2CommittedReceipt(second.input, sha256);
    expect(firstResult.receipt.operationHash).not.toBe(secondResult.receipt.operationHash);
    expect(
      await api.projectStateV2CommittedReceipt(
        {
          ...second.input,
          copyProof: first.copyProof,
          sourceImage: first.input.sourceImage,
          targetImage: first.input.targetImage,
          journalImage: first.input.journalImage,
        },
        digest,
      ),
    ).toEqual({ ok: false, code: "copy_unproven" });
    expect(digestCalls).toBe(0);
  });

  it("post-commit projector her image uyuşmazlığında aynı hatayı ve receipt yokluğunu korur", async () => {
    const api = load({ config: null }).cloud._internal;
    const { input } = projectionFixture(api);
    const cases = [
      ["sourceImage", image("wrong-source", null), "source_conflict"],
      ["sourceImage", image(input.sourceImage.key, "STILL-PRESENT"), "source_conflict"],
      ["targetImage", image("wrong-target", input.targetImage.value), "target_conflict"],
      ["targetImage", image(input.targetImage.key, "WRONG-VALUE"), "target_conflict"],
      ["journalImage", image("wrong-journal", input.journalImage.value), "journal_mismatch"],
      ["journalImage", image(input.journalImage.key, "FORGED"), "journal_mismatch"],
    ] as const;

    for (const [field, replacement, code] of cases) {
      let digestCalls = 0;
      const result = await api.projectStateV2CommittedReceipt(
        { ...input, [field]: replacement },
        () => {
          digestCalls++;
          return "a".repeat(64);
        },
      );
      expect(result).toEqual({ ok: false, code });
      expect(digestCalls).toBe(0);
    }
  });

  it("post-commit projector yalnızca 64 lowercase hex digest kabul eder", async () => {
    const api = load({ config: null }).cloud._internal;
    const { input } = projectionFixture(api);
    const invalidDigests = [
      () => "A".repeat(64),
      () => "a".repeat(63),
      () => "g".repeat(64),
      () => null,
      () => {
        throw new Error("digest failed");
      },
    ];

    for (const digest of invalidDigests) {
      expect(await api.projectStateV2CommittedReceipt(input, digest)).toEqual({
        ok: false,
        code: "invalid_digest",
      });
    }
    expect(await api.projectStateV2CommittedReceipt(input, null)).toEqual({
      ok: false,
      code: "invalid_digest",
    });
  });

  it("public value hash bağımsız attestation veya ownership kanıtı yerine geçmez", () => {
    const api = load({ config: null }).cloud._internal;
    const before = { physicalKey: "a@b.co_nexusnotif_quietEnabled", value: "true" };
    const evidence = {
      claimantUid: "u-long",
      logicalKey: "quietEnabled",
      freshReauth: true,
      before,
      current: { ...before },
      publicValueHash: sha256("true"),
      attestations: [],
    };

    expect(api.evaluateStateV2ClaimEvidence(evidence)).toEqual({
      ok: false,
      code: "evidence_required",
    });
    const hashOnly = api.evaluateStateV2ClaimEvidence({
      ...evidence,
      attestations: [
        {
          independentlyValidated: true,
          issuedBeforeClaim: true,
          uid: "u-long",
          physicalKey: before.physicalKey,
          logicalKey: "quietEnabled",
          valueHash: sha256("true"),
        },
      ],
    });
    expect(hashOnly.ok).toBe(false);
  });

  it("claim fresh reauth, unchanged before-image ve independent attestation olmadan açılmaz", () => {
    const api = load({ config: null }).cloud._internal;
    const before = { physicalKey: "a@b.co_nexusnotif_quietEnabled", value: "true" };
    const evidence = {
      claimantUid: "u-long",
      logicalKey: "quietEnabled",
      freshReauth: true,
      before,
      current: { ...before },
      remoteRow: { user_id: "u-long", key: "quietEnabled", value: "true" },
      meta: { quietEnabled: { h: "public-hash" } },
      alias: { uid: "u-long" },
      attestations: [],
    };

    expect(api.evaluateStateV2ClaimEvidence(evidence)).toEqual({
      ok: false,
      code: "evidence_required",
    });
    expect(api.evaluateStateV2ClaimEvidence({ ...evidence, freshReauth: false })).toEqual({
      ok: false,
      code: "reauth_required",
    });
    expect(
      api.evaluateStateV2ClaimEvidence({
        ...evidence,
        current: { ...before, value: "FALSE" },
      }),
    ).toEqual({ ok: false, code: "before_image_changed" });
  });

  it("geçerli attestation yeterli olabilir; iki sahip adayı aynı değerde bile conflict sayılır", () => {
    const api = load({ config: null }).cloud._internal;
    const before = { physicalKey: "a@b.co_nexusnotif_quietEnabled", value: "true" };
    const attestation = {
      independentlyValidated: true,
      issuedBeforeClaim: true,
      uid: "u-long",
      physicalKey: before.physicalKey,
      logicalKey: "quietEnabled",
      value: "true",
    };
    const evidence = {
      claimantUid: "u-long",
      logicalKey: "quietEnabled",
      freshReauth: true,
      before,
      current: { ...before },
      attestations: [attestation],
    };

    expect(api.evaluateStateV2ClaimEvidence(evidence)).toEqual({
      ok: true,
      code: "evidence_sufficient",
    });
    expect(
      api.evaluateStateV2ClaimEvidence({
        ...evidence,
        attestations: [attestation, { ...attestation, uid: "u-other" }],
      }),
    ).toEqual({ ok: false, code: "claim_conflict" });
    expect(
      api.evaluateStateV2ClaimEvidence({
        ...evidence,
        attestations: [{ ...attestation, independentlyValidated: false }],
      }),
    ).toEqual({ ok: false, code: "evidence_required" });
  });
});

describe("V2 client compatibility gate (live enforcement kapalı)", () => {
  const required = ["es2017", "code-point-length", "limit-propagation"];
  const validInput = (): any => ({
    clientVersion: "1.2.3",
    policy: { minimumVersion: "1.2.3", requiredCapabilities: [...required] },
    capabilities: { es2017: true, "code-point-length": true, "limit-propagation": true },
  });

  it("strict numeric version karşılaştırması below/equal/above ve çok haneli bileşenleri ayırt eder", () => {
    const api = load({ config: null }).cloud._internal;
    const at = (clientVersion: string, minimumVersion: string) => ({
      ...validInput(),
      clientVersion,
      policy: { minimumVersion, requiredCapabilities: [...required] },
    });

    expect(api.evaluateStateV2ClientGate(at("1.2.2", "1.2.3"))).toEqual({
      ok: false,
      code: "version_too_old",
    });
    expect(api.evaluateStateV2ClientGate(at("1.2.3", "1.2.3"))).toEqual({
      ok: true,
      code: "eligible_only",
    });
    expect(api.evaluateStateV2ClientGate(at("1.2.4", "1.2.3"))).toEqual({
      ok: true,
      code: "eligible_only",
    });
    expect(api.evaluateStateV2ClientGate(at("1.0.10", "1.0.9"))).toEqual({
      ok: true,
      code: "eligible_only",
    });
    expect(api.evaluateStateV2ClientGate(at("1.0.9", "1.0.10"))).toEqual({
      ok: false,
      code: "version_too_old",
    });
    expect(api.evaluateStateV2ClientGate(at("2.0.0", "1.99.99"))).toEqual({
      ok: true,
      code: "eligible_only",
    });
    expect(api.evaluateStateV2ClientGate(at("1.10.0", "1.9.99"))).toEqual({
      ok: true,
      code: "eligible_only",
    });
  });

  it("malformed client ve minimum versiyonları fail-closed reddeder", () => {
    const api = load({ config: null }).cloud._internal;
    const malformed = [
      "1.0",
      "1.0.76junk",
      "+1.0.0",
      "-1.0.0",
      "1.2.3.4",
      "1.0.0-alpha",
      "1.0.0+build",
      "v1.0.0",
      " 1.0.0",
      "1.0.0 ",
      "1.0.01",
      "01.0.0",
      "1.0.0.0",
      "1..0",
      "",
      "9007199254740992.0.0",
      null,
      1.0,
    ];

    for (const clientVersion of malformed) {
      expect(api.evaluateStateV2ClientGate({ ...validInput(), clientVersion })).toEqual({
        ok: false,
        code: "invalid_client_version",
      });
    }
    expect(
      api.evaluateStateV2ClientGate({
        ...validInput(),
        policy: { minimumVersion: "1.0.76junk", requiredCapabilities: [...required] },
      }),
    ).toEqual({ ok: false, code: "invalid_policy" });
    expect(
      api.evaluateStateV2ClientGate({
        ...validInput(),
        clientVersion: "also-bad",
        policy: { minimumVersion: "bad-minimum", requiredCapabilities: [...required] },
      }),
    ).toEqual({ ok: false, code: "invalid_policy" });
  });

  it("eksik veya malformed policy default-deny kalır", () => {
    const api = load({ config: null }).cloud._internal;
    const cases = [
      null,
      [],
      {},
      { ...validInput(), policy: null },
      { ...validInput(), policy: {} },
      { ...validInput(), policy: { requiredCapabilities: [...required] } },
      { ...validInput(), policy: { minimumVersion: "1.2.3" } },
      {
        ...validInput(),
        policy: { minimumVersion: "1.2.3", requiredCapabilities: [] },
      },
      {
        ...validInput(),
        policy: { minimumVersion: "1.2.3", requiredCapabilities: "es2017" },
      },
      {
        ...validInput(),
        policy: { minimumVersion: "1.2.3", requiredCapabilities: [""] },
      },
      {
        ...validInput(),
        policy: { minimumVersion: "1.2.3", requiredCapabilities: ["es2017", "es2017"] },
      },
      { ...validInput(), capabilities: null },
      { ...validInput(), capabilities: [] },
    ];
    const missingCapabilities = validInput();
    delete missingCapabilities.capabilities;
    cases.push(missingCapabilities);

    for (const input of cases) {
      expect(api.evaluateStateV2ClientGate(input)).toEqual({ ok: false, code: "invalid_policy" });
    }
  });

  it("yeni veya spoofed versiyon eksik capability ile eligible olamaz", () => {
    const api = load({ config: null }).cloud._internal;

    for (const name of required) {
      const input = validInput();
      input.clientVersion = "999.999.999";
      input.capabilities[name] = false;
      expect(api.evaluateStateV2ClientGate(input)).toEqual({
        ok: false,
        code: "capability_required",
        missing: [name],
      });
      delete input.capabilities[name];
      expect(api.evaluateStateV2ClientGate(input)).toEqual({
        ok: false,
        code: "capability_required",
        missing: [name],
      });
    }

    const multiple = validInput();
    multiple.capabilities = { "code-point-length": true };
    expect(api.evaluateStateV2ClientGate(multiple)).toEqual({
      ok: false,
      code: "capability_required",
      missing: ["es2017", "limit-propagation"],
    });
    const nonBoolean = validInput();
    nonBoolean.capabilities.es2017 = "true";
    expect(api.evaluateStateV2ClientGate(nonBoolean)).toEqual({
      ok: false,
      code: "capability_required",
      missing: ["es2017"],
    });
    const oldAndMissing = validInput();
    oldAndMissing.clientVersion = "1.2.2";
    oldAndMissing.capabilities = {};
    expect(api.evaluateStateV2ClientGate(oldAndMissing)).toEqual({
      ok: false,
      code: "version_too_old",
    });
  });

  it("caller-supplied custom capability çalışır ve input mutasyon yapmaz", () => {
    const api = load({ config: null }).cloud._internal;
    const input = validInput();
    input.policy.requiredCapabilities = ["custom-capability"];
    input.capabilities = { "custom-capability": true };
    const before = JSON.stringify(input);

    expect(api.evaluateStateV2ClientGate(input)).toEqual({ ok: true, code: "eligible_only" });
    expect(JSON.stringify(input)).toBe(before);
    input.capabilities = {};
    expect(api.evaluateStateV2ClientGate(input)).toEqual({
      ok: false,
      code: "capability_required",
      missing: ["custom-capability"],
    });
  });
});

function guard(win: Record<string, unknown>, storage: ReturnType<typeof makeStorage>) {
  const replace = vi.fn();
  win.location = { pathname: "/nexus-home.html", replace };
  new Function("window", "localStorage", readFileSync(join(REPO_ROOT, "src/app/auth.js"), "utf8"))(
    win,
    storage,
  );
  return replace;
}

describe("native session storage", () => {
  function vault() {
    const data = new Map<string, string>();
    return {
      available: () => true,
      encrypt: (value: string) => {
        const key = String(data.size);
        data.set(key, value);
        return key;
      },
      decrypt: (key: string) => data.get(key) ?? null,
    };
  }
  const sessionKey = "a@b.co_nexusCloudSession";
  const markerKey = "nexusMfaAssuredToken";
  const options = {
    config: CONFIG,
    assure: false,
    user: "a@b.co",
    handler: (call: Call) =>
      call.url.includes("grant_type=password")
        ? {
            access_token: "tok-1",
            refresh_token: "ref-1",
            expires_in: 3600,
            user: { id: "u1", email: "a@b.co" },
          }
        : { body: { id: "u1", factors: [] } },
  };
  it("seals sessions, assurance and discovery and rejects substituted records", async () => {
    const { win, cloud, storage } = load({ ...options, nativeVault: vault() });
    await cloud.signIn("a@b.co", "parola");
    await expect(cloud.needsSecondFactor()).resolves.toBe(false);
    expect(guard(win, storage)).not.toHaveBeenCalled();
    const records = [...storage._map].filter(
      ([key]) => key === sessionKey || key === markerKey || key.startsWith("nexusMfaDiscoveryOp_"),
    );
    expect(records.length).toBeGreaterThanOrEqual(3);
    for (const [, value] of records) expect(value).toMatch(/^nx-auth:1:[0-9]+$/);
    expect([...storage._map.values()].join(" ")).not.toMatch(/tok-1|ref-1/);
    storage.setItem(markerKey, storage.getItem(sessionKey)!);
    expect(guard(win, storage)).toHaveBeenCalledWith("nexus-login.html");
  });
  it("migrates matching legacy records and reopens them on the next navigation", () => {
    const storage = makeStorage();
    storage.setItem("nexusCurrentUser", "a@b.co");
    storage.setItem(sessionKey, JSON.stringify({ accessToken: "legacy" }));
    storage.setItem(markerKey, "legacy");
    const win = { NexusSecure: vault(), Capacitor: { isNativePlatform: () => true } };
    expect(guard(win, storage)).not.toHaveBeenCalled();
    const sealed = storage.getItem(sessionKey);
    expect(sealed).toMatch(/^nx-auth:1:/);
    expect(storage.getItem(markerKey)).toMatch(/^nx-auth:1:/);
    expect(guard(win, storage)).not.toHaveBeenCalled();
    expect(storage.getItem(sessionKey)).toBe(sealed);
  });
  it("does not write cleartext when a native encryption call fails", async () => {
    const { cloud, storage } = load({
      ...options,
      nativeVault: { ...vault(), encrypt: () => null },
    });
    await expect(cloud.signIn("a@b.co", "parola")).rejects.toBeDefined();
    expect(storage.getItem(sessionKey)).toBeNull();
    expect(storage.getItem(markerKey)).toBeNull();
  });
});
