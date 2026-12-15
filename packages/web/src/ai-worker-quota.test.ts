import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * AI Worker kotası (cloudflare-worker/nexus-ai): sunucu tarafı sayaç.
 * - Oturumlu: JWT (JWKS) doğrulanır → entitlement okunur → atomik RPC sayacı.
 *   İstemcinin bildirdiği plana güvenilmez.
 * - Anonim: IP günlük tavanı (KV). Kota dolunca 429, AI çağrılmaz.
 * - BYOK başlıkları artık yok sayılır (yol kaldırıldı).
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

// ES256 anahtar çifti + JWS üretimi (Supabase yeni projeler ES256 kullanır).
async function makeJwt(payload: Record<string, unknown>, opts: { expired?: boolean } = {}) {
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ]);
  const jwkPub: any = await crypto.subtle.exportKey("jwk", kp.publicKey);
  const kid = "test-key-1";
  const header = { alg: "ES256", typ: "JWT", kid };
  const now = Math.floor(Date.now() / 1000);
  const body = {
    sub: "11111111-2222-3333-4444-555555555555",
    email: "sahip@example.com",
    iat: now,
    exp: opts.expired ? now - 60 : now + 3600,
    ...payload,
  };
  const b64u = (buf: ArrayBuffer | string) => {
    const bytes = typeof buf === "string" ? new TextEncoder().encode(buf) : new Uint8Array(buf);
    let s = "";
    bytes.forEach((b) => (s += String.fromCharCode(b)));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const signing = b64u(JSON.stringify(header)) + "." + b64u(JSON.stringify(body));
  const sig = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    kp.privateKey,
    new TextEncoder().encode(signing),
  );
  const token = signing + "." + b64u(sig);
  const jwks = { keys: [{ ...jwkPub, kid, alg: "ES256", use: "sig" }] };
  return { token, jwks };
}

function fakeKv(seed: Record<string, string> = {}) {
  const map = new Map(Object.entries(seed));
  return {
    map,
    get: async (k: string) => map.get(k) ?? null,
    put: async (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

async function sha256hex(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

type Harness = {
  env: any;
  rpcCalls: Array<Record<string, any>>;
  aiCalls: number;
  worker: any;
};

async function loadWorker(
  opts: {
    jwks?: any;
    entitlement?: any[] | null;
    rpcResult?: boolean;
    familyRpcResult?: boolean;
    householdMembers?: any[] | null;
    householdRow?: any[] | null;
    kv?: ReturnType<typeof fakeKv>;
    supabase?: boolean;
  } = {},
): Promise<Harness> {
  const rpcCalls: Array<Record<string, any>> = [];
  let aiCalls = 0;
  const fetchMock = vi.fn(async (url: any, init: any) => {
    const u = String(url);
    if (u.includes(".well-known/jwks")) {
      return { ok: true, json: async () => opts.jwks ?? { keys: [] } };
    }
    if (u.includes("/rest/v1/nexus_entitlements")) {
      return { ok: true, json: async () => opts.entitlement ?? [] };
    }
    if (u.includes("/rest/v1/household_members")) {
      return { ok: true, json: async () => opts.householdMembers ?? [] };
    }
    if (u.includes("/rest/v1/households")) {
      return { ok: true, json: async () => opts.householdRow ?? [] };
    }
    if (u.includes("/rest/v1/rpc/nexus_ai_consume_family")) {
      rpcCalls.push({ fn: "family", ...JSON.parse(init.body || "{}") });
      return { ok: true, json: async () => opts.familyRpcResult ?? true };
    }
    if (u.includes("/rest/v1/rpc/nexus_ai_consume")) {
      rpcCalls.push(JSON.parse(init.body || "{}"));
      return { ok: true, json: async () => opts.rpcResult ?? true };
    }
    // Sağlayıcı zinciri çağrıları (Groq vb.) — bu testlerde Workers AI mock'u yeterli.
    return { ok: false, status: 500, json: async () => ({}) };
  });
  vi.stubGlobal("fetch", fetchMock);
  vi.resetModules(); // JWKS önbelleği modül düzeyinde: her test taze modül görsün
  const mod = await import(resolve(ROOT, "cloudflare-worker/nexus-ai/src/index.js"));
  const kv = opts.kv ?? fakeKv();
  const env: any = {
    AI: {
      run: async () => {
        aiCalls += 1;
        return { response: "Merhaba, yardımcı olurum." };
      },
    },
    RL: { limit: async () => ({ success: true }) },
    ...(opts.supabase === false
      ? {}
      : { SUPABASE_URL: "https://proj.supabase.co", SUPABASE_ANON_KEY: "anon-key" }),
    QUOTA: kv,
  };
  return {
    env,
    rpcCalls,
    get aiCalls() {
      return aiCalls;
    },
    worker: mod.default,
  } as any;
}

function chatReq(token?: string, extraHeaders: Record<string, string> = {}) {
  return new Request("https://nexus-ai.nexus-smarthome.workers.dev/", {
    method: "POST",
    headers: {
      Origin: "https://nexus-smarthome.pages.dev",
      "Content-Type": "application/json",
      "cf-connecting-ip": "1.2.3.4",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...extraHeaders,
    },
    body: JSON.stringify({ lang: "tr", messages: [{ role: "user", content: "selam" }] }),
  });
}

beforeEach(() => {
  vi.unstubAllGlobals();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AI Worker: sunucu taraflı kota", () => {
  it("anonim kullanıcıda IP günlük tavanı: sayaç 30 ise AI çağrılmaz, 429 döner", async () => {
    const day = new Date().toISOString().slice(0, 10);
    const key = "anon:" + (await sha256hex("1.2.3.4|" + day)).slice(0, 32);
    const h = await loadWorker({ kv: fakeKv({ [key]: "30" }) });
    const res = await h.worker.fetch(chatReq(), h.env);
    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error).toBe("quota_exceeded");
    expect(h.aiCalls).toBe(0);
    expect(h.rpcCalls).toHaveLength(0);
  });

  it("anonim kullanıcıda sayaç artar ve AI yanıtı gelir", async () => {
    const kv = fakeKv();
    const h = await loadWorker({ kv });
    const res = await h.worker.fetch(chatReq(), h.env);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.reply).toContain("Merhaba");
    expect(body.plan).toBe("free");
    const stored = [...kv.map.values()];
    expect(stored).toEqual(["1"]);
  });

  it("geçerli JWT + ücretsiz hesap: RPC günlük sayaçla çağrılır (p_monthly=false)", async () => {
    const { token, jwks } = await makeJwt({});
    const h = await loadWorker({ jwks, entitlement: [] });
    const res = await h.worker.fetch(chatReq(token), h.env);
    expect(res.status).toBe(200);
    expect(h.rpcCalls).toEqual([expect.objectContaining({ p_monthly: false })]);
  });

  it("geçerli JWT + aktif NEXUS+: RPC aylık sayaçla çağrılır (p_monthly=true)", async () => {
    const { token, jwks } = await makeJwt({});
    const h = await loadWorker({
      jwks,
      entitlement: [
        {
          plan: "Aylık",
          status: "active",
          period_end: new Date(Date.now() + 86400000).toISOString(),
        },
      ],
    });
    const res = await h.worker.fetch(chatReq(token), h.env);
    expect(res.status).toBe(200);
    expect(h.rpcCalls).toEqual([expect.objectContaining({ p_monthly: true })]);
    const body = await res.json();
    expect(body.plan).toBe("premium");
  });

  it("RPC kotayı reddederse 429 döner ve AI çağrılmaz", async () => {
    const { token, jwks } = await makeJwt({});
    const h = await loadWorker({ jwks, entitlement: [], rpcResult: false });
    const res = await h.worker.fetch(chatReq(token), h.env);
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe("quota_exceeded");
    expect(h.aiCalls).toBe(0);
  });

  it("süresi dolmuş entitlement ücretsiz sayılır (günlük sayaç)", async () => {
    const { token, jwks } = await makeJwt({});
    const h = await loadWorker({
      jwks,
      entitlement: [
        { plan: "Yıllık", status: "active", period_end: new Date(Date.now() - 1000).toISOString() },
      ],
    });
    const res = await h.worker.fetch(chatReq(token), h.env);
    expect(res.status).toBe(200);
    expect(h.rpcCalls[0].p_monthly).toBe(false);
  });

  it("bozuk/süresi geçmiş JWT anonim sayılır (RPC çağrılmaz, KV kullanılır)", async () => {
    const { token, jwks } = await makeJwt({}, { expired: true });
    const h = await loadWorker({ jwks, entitlement: [] });
    const res = await h.worker.fetch(chatReq(token), h.env);
    expect(res.status).toBe(200);
    expect(h.rpcCalls).toHaveLength(0);
  });

  it("BYOK başlıkları yok sayılır: normal zincir çalışır, byok alanı dönmez", async () => {
    const h = await loadWorker({});
    const res = await h.worker.fetch(
      chatReq(undefined, {
        "X-Nexus-Byok-Provider": "groq",
        "X-Nexus-Byok-Key": "kendi-anahtarim",
        "X-Nexus-Plan": "premium",
      }),
      h.env,
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.byok).toBeUndefined();
    expect(body.plan).toBe("free"); // başlıktaki premium iddiasına güvenilmez
    expect(h.aiCalls).toBeGreaterThan(0);
  });

  it("Family havuzu: üyenin kendi yetkisi yoksa sayaç ev sahibinden düşer (premium)", async () => {
    const { token, jwks } = await makeJwt({});
    const h = await loadWorker({
      jwks,
      entitlement: [],
      householdMembers: [{ household_id: "h1" }],
      householdRow: [{ created_by: "owner-uuid" }],
      familyRpcResult: true,
    });
    const res = await h.worker.fetch(chatReq(token), h.env);
    expect(res.status).toBe(200);
    expect(h.rpcCalls).toEqual([{ fn: "family", p_owner: "owner-uuid" }]);
    expect((await res.json()).plan).toBe("premium");
  });

  it("Family havuzu doluysa/ yetkisizse ücretsiz günlük hakka düşülür", async () => {
    const { token, jwks } = await makeJwt({});
    const h = await loadWorker({
      jwks,
      entitlement: [],
      householdMembers: [{ household_id: "h1" }],
      householdRow: [{ created_by: "owner-uuid" }],
      familyRpcResult: false,
    });
    const res = await h.worker.fetch(chatReq(token), h.env);
    expect(res.status).toBe(200);
    expect(h.rpcCalls).toEqual([
      { fn: "family", p_owner: "owner-uuid" },
      expect.objectContaining({ p_monthly: false }),
    ]);
  });

  it("STT de kota tüketir (RPC çağrılır, kota doluysa ses işlenmez)", async () => {
    const { token, jwks } = await makeJwt({});
    const h = await loadWorker({ jwks, entitlement: [], rpcResult: false });
    const req = new Request("https://nexus-ai.nexus-smarthome.workers.dev/stt", {
      method: "POST",
      headers: {
        Origin: "https://nexus-smarthome.pages.dev",
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ audio: "QUJD".repeat(30), lang: "tr" }),
    });
    const res = await h.worker.fetch(req, h.env);
    expect(res.status).toBe(429);
    expect(h.rpcCalls).toHaveLength(1);
    expect(h.aiCalls).toBe(0);
  });
});
