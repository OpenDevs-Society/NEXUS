import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createHash, webcrypto } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * ONVIF HTTP snapshot: recorded SOAP envelopes + real loopback HTTP.
 * These are protocol tests, NOT real-camera certification. RTSP live view and
 * SOAP/RTSP Digest are outside this slice; JPEG GET HTTP Digest is covered below.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SOURCE = readFileSync(resolve(ROOT, "src/app/lan-connectors.js"), "utf8");
const PAIR_SOURCE = readFileSync(resolve(ROOT, "src/app/pair-page.js"), "utf8");

const b64encode = (value: string) => Buffer.from(value, "binary").toString("base64");
const b64decode = (value: string) => Buffer.from(value, "base64").toString("binary");

function load(
  handler: (opts: any) => any = () => ({ status: 404, text: "" }),
  cryptoImpl: any = webcrypto,
) {
  const calls: any[] = [];
  const store = new Map<string, string>();
  const win: any = {
    nexusGetItem: (key: string) => store.get(key) ?? null,
    nexusSetItem: (key: string, value: string) => void store.set(key, String(value)),
    nexusDesktop: {
      http: (opts: any) => {
        calls.push(opts);
        return Promise.resolve(handler(opts));
      },
    },
  };
  new Function("window", "fetch", "crypto", "btoa", "atob", SOURCE)(
    win,
    () => Promise.reject(new Error("fetch yok")),
    cryptoImpl,
    b64encode,
    b64decode,
  );
  return { lan: win.nexusLan, calls, store, win };
}

function loadFetch(fetchImpl: typeof fetch, cryptoImpl: any = webcrypto) {
  const store = new Map<string, string>();
  const win: any = {
    nexusGetItem: (key: string) => store.get(key) ?? null,
    nexusSetItem: (key: string, value: string) => void store.set(key, String(value)),
  };
  new Function("window", "fetch", "crypto", "btoa", "atob", SOURCE)(
    win,
    fetchImpl,
    cryptoImpl,
    b64encode,
    b64decode,
  );
  return { lan: win.nexusLan, store };
}

const envelope = (body: string) =>
  `<?xml version="1.0"?><s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Body>${body}</s:Body></s:Envelope>`;

function actionOf(opts: any) {
  return String(opts.headers.SOAPAction || "")
    .replace(/"/g, "")
    .split("/")
    .pop();
}

function successHandler(origin: string) {
  return (opts: any) => {
    const action = actionOf(opts);
    if (action === "GetDeviceInformation")
      return {
        status: 200,
        text: envelope(
          `<tds:GetDeviceInformationResponse xmlns:tds="http://www.onvif.org/ver10/device/wsdl"><tds:Manufacturer>ACME</tds:Manufacturer><tds:Model>Cam &amp; One</tds:Model><tds:FirmwareVersion>1.2.3</tds:FirmwareVersion></tds:GetDeviceInformationResponse>`,
        ),
      };
    if (action === "GetCapabilities")
      return {
        status: 200,
        text: envelope(
          `<tds:GetCapabilitiesResponse xmlns:tds="http://www.onvif.org/ver10/device/wsdl" xmlns:tt="http://www.onvif.org/ver10/schema"><tds:Capabilities><tt:Media><tt:XAddr>${origin}/onvif/media_service</tt:XAddr></tt:Media></tds:Capabilities></tds:GetCapabilitiesResponse>`,
        ),
      };
    if (action === "GetProfiles")
      return {
        status: 200,
        text: envelope(
          `<trt:GetProfilesResponse xmlns:trt="http://www.onvif.org/ver10/media/wsdl" xmlns:tt="http://www.onvif.org/ver10/schema"><trt:Profiles token="profile-1"><tt:Name>Main</tt:Name></trt:Profiles></trt:GetProfilesResponse>`,
        ),
      };
    if (action === "GetSnapshotUri")
      return {
        status: 200,
        text: envelope(
          `<trt:GetSnapshotUriResponse xmlns:trt="http://www.onvif.org/ver10/media/wsdl" xmlns:tt="http://www.onvif.org/ver10/schema"><trt:MediaUri><tt:Uri>${origin}/snapshot.jpg?channel=1</tt:Uri></trt:MediaUri></trt:GetSnapshotUriResponse>`,
        ),
      };
    return { status: 404, text: "" };
  };
}

function tag(text: string, name: string) {
  const match = text.match(
    new RegExp(`<(?:\\w+:)?${name}\\b[^>]*>([\\s\\S]*?)</(?:\\w+:)?${name}\\s*>`, "i"),
  );
  return match ? match[1] : "";
}

describe("ONVIF SOAP discovery and authentication", () => {
  it("runs the real capability/profile/snapshot sequence and independently verifies WS-Security digest", async () => {
    const origin = "http://192.168.1.34:8080";
    const { lan, calls } = load(successHandler(origin));
    const found = await lan.onvif.connect(origin, "user", "pass");

    expect(found).toMatchObject({
      host: `${origin}/onvif/device_service`,
      protocol: "onvif",
      kind: "camera",
      caps: ["camera", "snapshot"],
      name: "ACME Cam & One",
      model: "Cam & One",
      options: {
        snapshotUri: `${origin}/snapshot.jpg?channel=1`,
        profileToken: "profile-1",
        mediaUrl: `${origin}/onvif/media_service`,
      },
      secret: { onvifUser: "user", onvifPass: "pass" },
    });
    expect(calls.map(actionOf)).toEqual([
      "GetDeviceInformation",
      "GetCapabilities",
      "GetProfiles",
      "GetSnapshotUri",
    ]);
    expect(calls[0].url).toBe(`${origin}/onvif/device_service`);
    expect(calls[1].url).toBe(`${origin}/onvif/device_service`);
    expect(calls.slice(2).every((call) => call.url === `${origin}/onvif/media_service`)).toBe(true);
    expect(calls.every((call) => call.method === "POST")).toBe(true);
    expect(calls[1].body).toContain("<Category>Media</Category>");
    expect(calls[3].body).toContain("<ProfileToken>profile-1</ProfileToken>");

    for (const call of calls) {
      const nonce = tag(call.body, "Nonce");
      const created = tag(call.body, "Created");
      const actual = tag(call.body, "Password");
      const expected = createHash("sha1")
        .update(
          Buffer.concat([
            Buffer.from(nonce, "base64"),
            Buffer.from(created, "utf8"),
            Buffer.from("pass", "utf8"),
          ]),
        )
        .digest("base64");
      expect(actual).toBe(expected);
      expect(tag(call.body, "Username")).toBe("user");
      expect(call.headers.Authorization).toBe(
        `Basic ${Buffer.from("user:pass").toString("base64")}`,
      );
      expect(call.headers["Content-Type"]).toContain("application/soap+xml");
    }
    expect(found.host).not.toContain("user");
    expect(JSON.stringify(found.options)).not.toContain("pass");
  });

  it("allows anonymous cameras without inventing an Authorization header or secret", async () => {
    const origin = "http://192.168.1.40";
    const { lan, calls } = load(successHandler(origin));
    const found = await lan.onvif.connect(origin);
    expect(found.secret).toBeUndefined();
    expect(calls).toHaveLength(4);
    for (const call of calls) {
      expect(call.headers.Authorization).toBeUndefined();
      expect(call.body).not.toContain("UsernameToken");
    }
  });

  it("tries another profile after an unsafe URI and never requests the public address", async () => {
    const origin = "http://192.168.1.41";
    const base = successHandler(origin);
    const { lan, calls } = load((opts) => {
      if (actionOf(opts) === "GetProfiles")
        return {
          status: 200,
          text: envelope(
            `<trt:GetProfilesResponse xmlns:trt="http://www.onvif.org/ver10/media/wsdl"><trt:Profiles token="bad"></trt:Profiles><trt:Profiles token="good"></trt:Profiles></trt:GetProfilesResponse>`,
          ),
        };
      if (actionOf(opts) === "GetSnapshotUri" && opts.body.includes(">bad<"))
        return {
          status: 200,
          text: envelope(
            `<trt:GetSnapshotUriResponse xmlns:trt="http://www.onvif.org/ver10/media/wsdl"><trt:MediaUri><trt:Uri>http://example.com/snapshot.jpg</trt:Uri></trt:MediaUri></trt:GetSnapshotUriResponse>`,
          ),
        };
      return base(opts);
    });
    const found = await lan.onvif.connect(origin);
    expect(found.options.snapshotUri).toBe(`${origin}/snapshot.jpg?channel=1`);
    expect(found.options.profileToken).toBe("good");
    expect(calls.some((call) => new URL(String(call.url)).hostname === "example.com")).toBe(false);
  });

  it("does not forward camera credentials to a different private host from a response", async () => {
    const origin = "http://192.168.1.42";
    const base = successHandler(origin);
    const { lan, calls } = load((opts) => {
      if (actionOf(opts) === "GetCapabilities")
        return {
          status: 200,
          text: envelope(
            `<tds:GetCapabilitiesResponse xmlns:tds="http://www.onvif.org/ver10/device/wsdl" xmlns:tt="http://www.onvif.org/ver10/schema"><tds:Capabilities><tt:Media><tt:XAddr>http://192.168.1.99/onvif/media_service</tt:XAddr></tt:Media></tds:Capabilities></tds:GetCapabilitiesResponse>`,
          ),
        };
      return base(opts);
    });
    await expect(lan.onvif.connect(origin, "user", "pass")).rejects.toMatchObject({
      code: "unsafe-url",
    });
    expect(calls).toHaveLength(2);
    expect(calls.some((call) => String(call.url).includes("192.168.1.99"))).toBe(false);
    expect(
      lan.onvif.snapshotUrl({
        host: origin,
        protocol: "onvif",
        options: { snapshotUri: "http://192.168.1.99/snapshot.jpg" },
      }),
    ).toBeNull();
  });

  it("rejects RTSP, userinfo, sensitive query keys, and public Device Service URLs before transport", async () => {
    const { lan, calls } = load(successHandler("http://192.168.1.42"));
    await expect(lan.onvif.connect("rtsp://192.168.1.42/live")).rejects.toMatchObject({
      code: "rtsp-unsupported",
    });
    await expect(
      lan.onvif.connect("http://user:pass@192.168.1.42/onvif/device_service"),
    ).rejects.toMatchObject({
      code: "unsafe-url",
    });
    await expect(
      lan.onvif.connect("http://example.com/onvif/device_service"),
    ).rejects.toMatchObject({
      code: "unsafe-url",
    });
    expect(
      lan.onvif.snapshotUrl({
        protocol: "onvif",
        options: { snapshotUri: "http://192.168.1.42/snapshot.jpg?token=secret" },
      }),
    ).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("maps HTTP 401 and SOAP authentication faults to an honest auth error", async () => {
    const unauthorized = load(() => ({ status: 401, text: "" }));
    await expect(
      unauthorized.lan.onvif.connect("http://192.168.1.43", "u", "p"),
    ).rejects.toMatchObject({
      code: "auth",
    });
    expect(unauthorized.calls).toHaveLength(1);

    const fault = load(() => ({
      status: 500,
      text: envelope(
        `<s:Fault xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Code><s:Value>s:Sender</s:Value></s:Code><s:Reason><s:Text>FailedAuthentication</s:Text></s:Reason></s:Fault>`,
      ),
    }));
    await expect(fault.lan.onvif.connect("http://192.168.1.44", "u", "p")).rejects.toMatchObject({
      code: "auth",
    });
  });
});

describe("ONVIF JPEG transport and secret storage", () => {
  it("uses binary HTTP with stored Basic credentials and rejects non-JPEG or public targets", async () => {
    const origin = "http://192.168.1.50";
    const { lan, calls, store } = load((opts) => ({
      status: 200,
      bytes: opts.url.includes("bad") ? [1, 2, 3, 4] : [0xff, 0xd8, 0xff, 0xd9],
      headers: { "content-type": "image/jpeg" },
    }));
    store.set(
      "nexusLanSecrets",
      JSON.stringify({ cam1: { onvifUser: "user", onvifPass: "pass" } }),
    );
    const device = { id: "cam1", protocol: "onvif", host: origin };
    const result = await lan.onvif.fetchSnapshot(device, `${origin}/snapshot.jpg`);
    expect(Array.from(result.bytes)).toEqual([0xff, 0xd8, 0xff, 0xd9]);
    expect(result.contentType).toBe("image/jpeg");
    expect(calls[0].binary).toBe(true);
    expect(calls[0].headers.Authorization).toBe(
      `Basic ${Buffer.from("user:pass").toString("base64")}`,
    );

    await expect(lan.onvif.fetchSnapshot(device, `${origin}/bad.jpg`)).rejects.toThrow(/JPEG/);
    const before = calls.length;
    await expect(
      lan.onvif.fetchSnapshot(device, "http://example.com/snapshot.jpg"),
    ).rejects.toMatchObject({
      code: "unsafe-url",
    });
    expect(calls).toHaveLength(before);
  });

  it("keeps ONVIF credentials out of the paired record when the real pair-page store function runs", () => {
    const start = PAIR_SOURCE.indexOf("function storeFoundDevice(found) {");
    const end = PAIR_SOURCE.indexOf("function homeLinkHtml()", start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    let paired: any[] = [];
    const savedSecrets = new Map<string, any>();
    const win = {
      nexusLan: {
        secrets: {
          set: (id: string, value: any) => savedSecrets.set(id, value),
        },
      },
    };
    const factory = new Function(
      "window",
      "getPairedDevices",
      "nexusSetItem",
      "KIND_PROFILE",
      "PROTOCOL_EXTRA",
      "PROTOCOL_CT",
      "PROTOCOL_POWERON",
      "PROTOCOL_IMG",
      `${PAIR_SOURCE.slice(start, end)}\nreturn storeFoundDevice;`,
    );
    const storeFoundDevice = factory(
      win,
      () => paired,
      (_key: string, value: string) => {
        paired = JSON.parse(value);
      },
      {
        camera: { caps: ["camera", "snapshot"], img: "security-indoor-camera.png" },
        switch: { caps: ["switch"], img: "control-single-wall-switch.png" },
      },
      {},
      {},
      {},
      {},
    );
    const found = {
      host: "http://192.168.1.60/onvif/device_service",
      protocol: "onvif",
      kind: "camera",
      caps: ["camera", "snapshot"],
      name: "ACME Camera",
      model: "One",
      img: "security-indoor-camera.png",
      options: { snapshotUri: "http://192.168.1.60/snapshot.jpg", profileToken: "p1" },
      secret: { onvifUser: "secret-user", onvifPass: "secret-pass" },
    };
    expect(storeFoundDevice(found)).toBe(true);
    expect(paired).toHaveLength(1);
    expect(paired[0].secret).toBeUndefined();
    expect(paired[0].onvifUser).toBeUndefined();
    expect(paired[0].onvifPass).toBeUndefined();
    expect(JSON.stringify(paired[0])).not.toContain("secret-user");
    expect(JSON.stringify(paired[0])).not.toContain("secret-pass");
    expect(paired[0].options.snapshotUri).toBe(found.options.snapshotUri);
    expect(savedSecrets.get(paired[0].id)).toEqual(found.secret);
  });
});

describe("ONVIF pair form behavior", () => {
  function loadForm(connect: (host: string, username: string, password: string) => Promise<any>) {
    const start = PAIR_SOURCE.indexOf("function onvifText(");
    const end = PAIR_SOURCE.indexOf("function connectHomeAssistant()", start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const elements: Record<string, any> = {
      "onvif-direct-host": { value: "http://192.168.1.70" },
      "onvif-direct-username": { value: "user" },
      "onvif-direct-password": { value: "pass" },
      "onvif-direct-status": { textContent: "", classList: { remove: () => {} } },
      "onvif-result": { innerHTML: "" },
      "onvif-direct-connect-btn": { disabled: false },
    };
    const document = { getElementById: (id: string) => elements[id] || null };
    const win: any = {
      nexusT: (tr: string) => tr,
      nexusLan: { onvif: { connect } },
    };
    const stored: any[] = [];
    const factory = new Function(
      "window",
      "document",
      "setCardStatus",
      "foundImageHtml",
      "escapeHtml",
      "homeLinkHtml",
      "storeFoundDevice",
      "lucide",
      `${PAIR_SOURCE.slice(start, end)}\nreturn { connectOnvifDirect, addOnvifDevice };`,
    );
    const actions = factory(
      win,
      document,
      (element: any, text: string, tone: string) => {
        element.textContent = `${tone}:${text}`;
      },
      () => "IMAGE",
      (value: unknown) => String(value),
      () => "HOME",
      (found: any) => {
        stored.push(found);
        return true;
      },
      { createIcons: () => {} },
    );
    return { ...actions, elements, win, stored };
  }

  const flush = async () => {
    for (let index = 0; index < 12; index++) await Promise.resolve();
  };

  it("clears the password after discovery and adds the verified camera through the real form functions", async () => {
    const found = {
      host: "http://192.168.1.70/onvif/device_service",
      protocol: "onvif",
      kind: "camera",
      caps: ["camera", "snapshot"],
      name: "Form Camera",
      options: { snapshotUri: "http://192.168.1.70/snapshot.jpg" },
      secret: { onvifUser: "user", onvifPass: "pass" },
    };
    let credentials: any;
    const form = loadForm((host, username, password) => {
      credentials = { host, username, password };
      return Promise.resolve(found);
    });
    form.connectOnvifDirect();
    await flush();
    expect(credentials).toEqual({
      host: "http://192.168.1.70",
      username: "user",
      password: "pass",
    });
    expect(form.elements["onvif-direct-password"].value).toBe("");
    expect(form.elements["onvif-result"].innerHTML).toContain(
      'data-pair-action="add-onvif-device"',
    );
    expect(form.win.__nexusOnvifDevice).toBe(found);

    form.addOnvifDevice();
    expect(form.stored).toEqual([found]);
    expect(form.elements["onvif-direct-status"].textContent).toContain("Kamera eklendi");
    expect(form.win.__nexusOnvifDevice).toBeNull();
  });

  it("shows the RTSP limitation and re-enables the connect button after failure", async () => {
    const form = loadForm(() =>
      Promise.reject(Object.assign(new Error("rtsp"), { code: "rtsp-unsupported" })),
    );
    form.connectOnvifDirect();
    await flush();
    expect(form.elements["onvif-direct-status"].textContent).toContain("RTSP");
    expect(form.elements["onvif-result"].innerHTML).toBe("");
    expect(form.elements["onvif-direct-connect-btn"].disabled).toBe(false);
    expect(form.stored).toHaveLength(0);
  });
});

const running: Array<{ close: () => Promise<void> }> = [];
afterEach(async () => {
  await Promise.all(running.splice(0).map((server) => server.close()));
});

async function startOnvifServer() {
  const requests: Array<{ method: string; url: string; headers: any; body: string }> = [];
  let origin = "";
  const expectedAuth = `Basic ${Buffer.from("user:pass").toString("base64")}`;
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    requests.push({ method: req.method || "", url: req.url || "", headers: req.headers, body });
    if (req.headers.authorization !== expectedAuth) {
      res.writeHead(401);
      res.end();
      return;
    }
    if (req.method === "GET" && req.url === "/snapshot.jpg?channel=1") {
      res.writeHead(200, { "content-type": "image/jpeg" });
      res.end(Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
      return;
    }
    const action = String(req.headers.soapaction || "")
      .replace(/"/g, "")
      .split("/")
      .pop();
    res.writeHead(200, { "content-type": "application/soap+xml" });
    const response = successHandler(origin)({ headers: { SOAPAction: action }, body });
    res.end(response.text);
  });
  await new Promise<void>((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const lab = {
    origin,
    requests,
    close: () =>
      new Promise<void>((resolveClose, rejectClose) => {
        server.close((error) => (error ? rejectClose(error) : resolveClose()));
        server.closeAllConnections();
      }),
  };
  running.push(lab);
  return lab;
}

describe("ONVIF real loopback HTTP", () => {
  it("discovers and fetches a JPEG through fetch with the paired secret record", async () => {
    const lab = await startOnvifServer();
    const { lan, store } = loadFetch(fetch);
    const found = await lan.onvif.connect(lab.origin, "user", "pass");
    expect(found.options.snapshotUri).toBe(`${lab.origin}/snapshot.jpg?channel=1`);

    store.set("nexusLanSecrets", JSON.stringify({ cam1: found.secret }));
    const paired = { ...found, id: "cam1" };
    delete paired.secret;
    const image = await lan.onvif.fetchSnapshot(paired, paired.options.snapshotUri);
    expect(Array.from(image.bytes)).toEqual([0xff, 0xd8, 0xff, 0xd9]);
    expect(lab.requests.map((request) => request.method)).toEqual([
      "POST",
      "POST",
      "POST",
      "POST",
      "GET",
    ]);
    expect(lab.requests.at(-1)?.url).toBe("/snapshot.jpg?channel=1");
    expect(lab.requests.at(-1)?.headers.authorization).toBe(
      `Basic ${Buffer.from("user:pass").toString("base64")}`,
    );
    expect(JSON.stringify(paired)).not.toContain('"onvifPass"');
  });
});

describe("ONVIF JPEG HTTP Digest", () => {
  const origin = "http://192.168.1.80";
  const uri = "/snapshot.jpg?channel=1&quality=high";
  const safeUrl = `${origin}${uri}`;
  const nonce = "dcd98b7102dd2f0e8b11d0f600bfb0c093";
  const opaque = "5ccc069c403ebaf9f0171e9517f40e41";
  const realm = "testrealm@host.com";

  function cryptoSequence() {
    let next = 0;
    return {
      subtle: webcrypto.subtle,
      getRandomValues: (array: Uint8Array) => {
        for (let index = 0; index < array.length; index++) array[index] = next++ & 0xff;
        return array;
      },
    };
  }

  function seedCredentials(store: Map<string, string>) {
    store.set(
      "nexusLanSecrets",
      JSON.stringify({ cam1: { onvifUser: "user", onvifPass: "pass" } }),
    );
  }

  function device() {
    return { id: "cam1", protocol: "onvif", host: origin };
  }

  function jpeg() {
    return {
      status: 200,
      bytes: [0xff, 0xd8, 0xff, 0xd9],
      headers: { "content-type": "image/jpeg" },
    };
  }

  function challenge(algorithm = "MD5") {
    return `Digest realm="${realm}", nonce="${nonce}", qop="auth", opaque="${opaque}", algorithm=${algorithm}`;
  }

  function params(header: string) {
    const out: Record<string, string> = {};
    // Split the Digest fields only at commas outside quoted strings.
    const fields = header.replace(/^Digest\s+/i, "");
    let quoted = false;
    let start = 0;
    for (let i = 0; i <= fields.length; i++) {
      if (quoted && fields[i] === "\\") {
        i++;
        continue;
      }
      if (fields[i] === '"') quoted = !quoted;
      if (i < fields.length && (quoted || fields[i] !== ",")) continue;
      const field = fields.slice(start, i).trim();
      start = i + 1;
      const separator = field.indexOf("=");
      if (separator <= 0) continue;
      const key = field.slice(0, separator).trim().toLowerCase();
      if (!/^[a-z][a-z0-9_-]*$/.test(key)) continue;
      const value = field.slice(separator + 1).trim();
      out[key] =
        value.startsWith('"') && value.endsWith('"')
          ? value.slice(1, -1).replace(/\\(.)/g, "$1")
          : value;
    }
    return out;
  }

  function expectedDigest(
    nodeAlgorithm: string,
    options: {
      username?: string;
      password?: string;
      realm?: string;
      nonce?: string;
      uri?: string;
      cnonce: string;
      nc?: string;
      encoding?: "utf8" | "latin1";
    },
  ) {
    const hash = (value: string) =>
      createHash(nodeAlgorithm)
        .update(
          options.encoding === "latin1" ? Buffer.from(value, "latin1") : Buffer.from(value, "utf8"),
        )
        .digest("hex");
    const ha1 = hash(
      `${options.username || "user"}:${options.realm || realm}:${options.password || "pass"}`,
    );
    const ha2 = hash(`GET:${options.uri || uri}`);
    return hash(
      `${ha1}:${options.nonce || nonce}:${options.nc || "00000001"}:${options.cnonce}:auth:${ha2}`,
    );
  }

  it("matches RFC 1321 vectors and deterministic random Node MD5 cross-checks", () => {
    const { lan } = load();
    const md5 = lan.internals.onvifMd5;
    const vectors = [
      ["", "d41d8cd98f00b204e9800998ecf8427e"],
      ["a", "0cc175b9c0f1b6a831c399e269772661"],
      ["abc", "900150983cd24fb0d6963f7d28e17f72"],
      ["message digest", "f96b697d7cb7938d525a2f31aaf161d0"],
      ["abcdefghijklmnopqrstuvwxyz", "c3fcd3d76192e4007dfb496cca67e13b"],
      [
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
        "d174ab98d277d9f5a5611c2c9f419d9f",
      ],
      [
        "12345678901234567890123456789012345678901234567890123456789012345678901234567890",
        "57edf4a22be3c955ac49da2e2107b67a",
      ],
    ];
    for (const [value, expected] of vectors) expect(md5(value)).toBe(expected);
    expect(md5("✓")).toBe(createHash("md5").update("✓", "utf8").digest("hex"));

    let state = 0x12345678;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state & 0xff;
    };
    for (const length of [0, 1, 2, 3, 7, 55, 56, 57, 63, 64, 65, 119, 120, 121, 1000]) {
      const bytes = Uint8Array.from({ length }, random);
      expect(md5(bytes)).toBe(createHash("md5").update(Buffer.from(bytes)).digest("hex"));
    }
    for (let sample = 0; sample < 40; sample++) {
      const bytes = Uint8Array.from({ length: 17 + sample * 3 }, random);
      expect(md5(bytes)).toBe(createHash("md5").update(Buffer.from(bytes)).digest("hex"));
    }
  });

  it("parses one Digest challenge and rejects malformed, duplicate or unsupported challenges", () => {
    const { lan } = load();
    const parse = lan.internals.onvifDigestChallenge;
    expect(
      parse(
        `Basic realm="basic", Digest realm="${realm}", nonce="${nonce}", qop="auth,auth-int", opaque="${opaque}", algorithm=MD5, charset=UTF-8`,
      ),
    ).toMatchObject({
      realm,
      nonce,
      qop: "auth",
      opaque,
      algorithm: "MD5",
      algorithmSpecified: true,
    });
    expect(
      parse(`Digest realm = "${realm}", nonce = "${nonce}", qop = "auth", algorithm = MD5`),
    ).toMatchObject({ realm, nonce, qop: "auth", algorithm: "MD5", algorithmSpecified: true });
    expect(
      parse(`Digest realm="${realm}", nonce="${nonce}", qop="auth", charset=ISO-8859-1`),
    ).toMatchObject({ charset: "ISO-8859-1", charsetSpecified: true });

    const codeOf = (header: string) => {
      try {
        parse(header);
        return "";
      } catch (error: any) {
        return error.code;
      }
    };
    const rejected: Array<[string, string]> = [
      [`Digest realm="${realm}", qop="auth"`, "auth"],
      [`Digest realm="${realm}", nonce="${nonce}"`, "digest-unsupported"],
      [`Digest realm="${realm}", nonce="${nonce}", qop="auth-int"`, "digest-unsupported"],
      [
        `Digest realm="${realm}", nonce="${nonce}", qop="auth", algorithm=MD5-sess`,
        "digest-unsupported",
      ],
      [
        `Digest realm="${realm}", nonce="${nonce}", qop="auth", algorithm=SHA-512-256`,
        "digest-unsupported",
      ],
      [
        `Digest realm="${realm}", nonce="${nonce}", qop="auth", algorithm = SHA-512-256`,
        "digest-unsupported",
      ],
      [
        `Digest realm="${realm}", nonce="${nonce}", qop="auth", algorithm = MD5-sess`,
        "digest-unsupported",
      ],
      [
        `Digest realm="${realm}", nonce="${nonce}", qop="auth", algorithm=ſHA-256`,
        "digest-unsupported",
      ],
      [`Digest realm="${realm}", nonce="${nonce}", qop="auth", algorithm=""`, "digest-unsupported"],
      [`Digest realm="${realm}",\r\nnonce="${nonce}", qop="auth"`, "auth"],
      [`Digest realm="${realm}", nonce="good", qop="auth", nonce = "evil"`, "auth"],
      [
        `Digest realm="${realm}", nonce="${nonce}", qop="auth", charset=UTF-16`,
        "digest-unsupported",
      ],
      [`Digest realm="${realm}", nonce="one", nonce="two", qop="auth"`, "auth"],
      [
        `Digest realm="one", nonce="one", qop="auth", Digest realm="two", nonce="two", qop="auth"`,
        "auth",
      ],
      [`Digest realm="${realm}", nonce="bad\r\nX-Evil: yes", qop="auth"`, "auth"],
      [`Digest realm="${realm}", nonce="unterminated, qop="auth"`, "auth"],
    ];
    for (const [header, code] of rejected) expect(codeOf(header)).toBe(code);
  });

  it.each([
    { algorithm: "MD5", nodeAlgorithm: "md5" },
    { algorithm: "SHA-256", nodeAlgorithm: "sha256" },
  ])(
    "retries one identical JPEG GET with independent $algorithm Digest proof",
    async ({ algorithm, nodeAlgorithm }) => {
      const { lan, calls, store } = load(() => {
        if (calls.length === 1)
          return { status: 401, headers: { "WWW-Authenticate": challenge(algorithm) } };
        return jpeg();
      }, cryptoSequence());
      seedCredentials(store);

      const result = await lan.onvif.fetchSnapshot(device(), safeUrl);

      expect(Array.from(result.bytes)).toEqual([0xff, 0xd8, 0xff, 0xd9]);
      expect(calls).toHaveLength(2);
      expect(calls[0].url).toBe(safeUrl);
      expect(calls[0].redirect).toBeUndefined();
      expect(calls[0].disableRedirects).toBeUndefined();
      expect(calls[1].url).toBe(safeUrl);
      expect(calls[1].method).toBe("GET");
      expect(calls[1].binary).toBe(true);
      expect(calls[1].timeoutMs).toBe(calls[0].timeoutMs);
      expect(calls[1].redirect).toBe("manual");
      expect(calls[1].disableRedirects).toBe(true);
      expect(calls[0].headers.Authorization).toMatch(/^Basic /);
      const authorization = calls[1].headers.Authorization;
      expect(authorization).toMatch(/^Digest /);
      expect(authorization).not.toContain("Basic");
      const fields = params(authorization);
      const cnonce = "000102030405060708090a0b0c0d0e0f";
      expect(fields).toMatchObject({
        username: "user",
        realm,
        nonce,
        uri,
        qop: "auth",
        nc: "00000001",
        cnonce,
        opaque,
        algorithm,
      });
      expect(fields.response).toMatch(/^[0-9a-f]+$/);
      expect(fields.response).toBe(expectedDigest(nodeAlgorithm, { cnonce }));
    },
  );

  it("uses a fresh cryptographic cnonce for each independent challenge", async () => {
    let request = 0;
    const { lan, calls, store } = load(() => {
      request++;
      return request % 2 === 1
        ? { status: 401, headers: { "WWW-Authenticate": challenge() } }
        : jpeg();
    }, cryptoSequence());
    seedCredentials(store);

    await lan.onvif.fetchSnapshot(device(), safeUrl);
    await lan.onvif.fetchSnapshot(device(), safeUrl);

    expect(calls).toHaveLength(4);
    const first = params(calls[1].headers.Authorization).cnonce;
    const second = params(calls[3].headers.Authorization).cnonce;
    expect(first).toBe("000102030405060708090a0b0c0d0e0f");
    expect(second).toBe("101112131415161718191a1b1c1d1e1f");
    expect(second).not.toBe(first);
  });

  it("never performs a second retry when the Digest response is also 401", async () => {
    const { lan, calls, store } = load(
      () => ({ status: 401, headers: { "WWW-Authenticate": challenge() } }),
      cryptoSequence(),
    );
    seedCredentials(store);

    await expect(lan.onvif.fetchSnapshot(device(), safeUrl)).rejects.toMatchObject({
      code: "auth",
      status: 401,
    });
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe(safeUrl);
    expect(calls[1].url).toBe(safeUrl);
    expect(calls[1].headers.Authorization).toMatch(/^Digest /);
  });

  it("does not retry Basic-only, malformed, unsupported or credentialsiz challenges", async () => {
    const cases = [
      { header: 'Basic realm="basic"', credentials: true, code: "auth" },
      { header: challenge("SHA-512-256"), credentials: true, code: "digest-unsupported" },
      { header: `Digest realm="${realm}", qop="auth"`, credentials: true, code: "auth" },
      { header: challenge(), credentials: false, code: "auth" },
    ];
    for (const item of cases) {
      const { lan, calls, store } = load(() => ({
        status: 401,
        headers: { "WWW-Authenticate": item.header },
      }));
      if (item.credentials) seedCredentials(store);
      await expect(lan.onvif.fetchSnapshot(device(), safeUrl)).rejects.toMatchObject({
        code: item.code,
      });
      expect(calls).toHaveLength(1);
    }
  });

  it("proves Digest retry through real loopback fetch with an independent Node verifier", async () => {
    const requests: Array<{ method: string; url: string; authorization: string }> = [];
    const loopNonce = "loopback-nonce-0123456789";
    const loopRealm = "loopback";
    const server = createServer((req, res) => {
      const authorization = String(req.headers.authorization || "");
      requests.push({
        method: req.method || "",
        url: req.url || "",
        authorization,
      });
      if (!authorization.startsWith("Digest ")) {
        res.writeHead(401, {
          "WWW-Authenticate": `Digest realm="${loopRealm}", nonce="${loopNonce}", qop="auth", algorithm=MD5`,
        });
        res.end();
        return;
      }
      const fields = params(authorization);
      const expected = expectedDigest("md5", {
        realm: loopRealm,
        nonce: loopNonce,
        uri: req.url || "",
        cnonce: fields.cnonce,
        nc: fields.nc,
      });
      if (fields.response !== expected || fields.uri !== req.url || fields.nc !== "00000001") {
        res.writeHead(401);
        res.end();
        return;
      }
      res.writeHead(200, { "content-type": "image/jpeg" });
      res.end(Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
    });
    await new Promise<void>((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
    const loopOrigin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    running.push({
      close: () =>
        new Promise<void>((resolveClose, rejectClose) => {
          server.close((error) => (error ? rejectClose(error) : resolveClose()));
          server.closeAllConnections();
        }),
    });
    const { lan, store } = loadFetch(fetch, cryptoSequence());
    store.set(
      "nexusLanSecrets",
      JSON.stringify({ cam1: { onvifUser: "user", onvifPass: "pass" } }),
    );
    const loopDevice = {
      id: "cam1",
      protocol: "onvif",
      host: loopOrigin,
      options: { snapshotUri: `${loopOrigin}/snapshot.jpg?channel=1` },
    };

    const image = await lan.onvif.fetchSnapshot(loopDevice, loopDevice.options.snapshotUri);

    expect(Array.from(image.bytes)).toEqual([0xff, 0xd8, 0xff, 0xd9]);
    expect(requests).toHaveLength(2);
    expect(requests.map((request) => request.method)).toEqual(["GET", "GET"]);
    expect(requests[0].url).toBe(requests[1].url);
    expect(requests[0].authorization).toMatch(/^Basic /);
    expect(requests[1].authorization).toMatch(/^Digest /);
  });

  it.each([
    { label: "default", suffix: "" },
    { label: "legacy", suffix: ", charset=ISO-8859-1" },
    { label: "UTF-8", suffix: ", charset=UTF-8" },
  ])("rejects non-ASCII credentials for $label charset before retry", async ({ suffix }) => {
    const header = `Digest realm="r", nonce="n", qop="auth", algorithm=MD5${suffix}`;
    const { lan, calls, store } = load(() => {
      if (calls.length === 1) return { status: 401, headers: { "WWW-Authenticate": header } };
      return jpeg();
    }, cryptoSequence());
    store.set("nexusLanSecrets", JSON.stringify({ cam1: { onvifUser: "uä", onvifPass: "pä" } }));

    await expect(lan.onvif.fetchSnapshot(device(), safeUrl)).rejects.toMatchObject({
      code: "digest-unsupported",
    });
    expect(calls).toHaveLength(1);
  });

  it.each([
    { label: "default", suffix: "" },
    { label: "UTF-8", suffix: ", charset=UTF-8" },
  ])("rejects non-ASCII opaque for $label charset before retry", async ({ suffix }) => {
    const header = `Digest realm="r", nonce="n", qop="auth", opaque="✓", algorithm=MD5${suffix}`;
    const { lan, calls, store } = load(() => {
      if (calls.length === 1) return { status: 401, headers: { "WWW-Authenticate": header } };
      return jpeg();
    }, cryptoSequence());
    seedCredentials(store);

    await expect(lan.onvif.fetchSnapshot(device(), safeUrl)).rejects.toMatchObject({
      code: "digest-unsupported",
    });
    expect(calls).toHaveLength(1);
  });

  it("preserves ASCII Digest credentials with explicit UTF-8", async () => {
    const header = `${challenge()}, charset=UTF-8`;
    const { lan, calls, store } = load(() => {
      if (calls.length === 1) return { status: 401, headers: { "WWW-Authenticate": header } };
      return jpeg();
    }, cryptoSequence());
    seedCredentials(store);

    await lan.onvif.fetchSnapshot(device(), safeUrl);

    expect(calls).toHaveLength(2);
    const fields = params(calls[1].headers.Authorization);
    expect(fields.response).toBe(
      expectedDigest("md5", { cnonce: fields.cnonce, encoding: "utf8" }),
    );
  });

  it("passes disableRedirects to the native HTTP plugin on the Digest retry", async () => {
    const calls: any[] = [];
    const store = new Map<string, string>();
    const win: any = {
      nexusGetItem: (key: string) => store.get(key) ?? null,
      nexusSetItem: (key: string, value: string) => void store.set(key, String(value)),
      Capacitor: {
        isNativePlatform: () => true,
        Plugins: {
          Http: {
            request: (opts: any) => {
              calls.push(opts);
              return Promise.resolve(
                calls.length === 1
                  ? { status: 401, headers: { "WWW-Authenticate": challenge() } }
                  : jpeg(),
              );
            },
          },
        },
      },
    };
    new Function("window", "fetch", "crypto", "btoa", "atob", SOURCE)(
      win,
      () => Promise.reject(new Error("fetch yok")),
      webcrypto,
      b64encode,
      b64decode,
    );
    seedCredentials(store);

    await win.nexusLan.onvif.fetchSnapshot(device(), safeUrl);

    expect(calls).toHaveLength(2);
    expect(calls[0].disableRedirects).toBeUndefined();
    expect(calls[1].url).toBe(safeUrl);
    expect(calls[1].disableRedirects).toBe(true);
  });

  it("does not follow a redirect after the Digest retry through real fetch", async () => {
    const requests: Array<{ url: string; authorization: string }> = [];
    const server = createServer((req, res) => {
      const authorization = String(req.headers.authorization || "");
      requests.push({ url: req.url || "", authorization });
      if (req.url === "/other") {
        res.writeHead(200, { "content-type": "image/jpeg" });
        res.end(Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
        return;
      }
      if (!authorization.startsWith("Digest ")) {
        res.writeHead(401, { "WWW-Authenticate": challenge() });
        res.end();
        return;
      }
      res.writeHead(302, { Location: "/other" });
      res.end();
    });
    await new Promise<void>((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
    const loopOrigin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    running.push({
      close: () =>
        new Promise<void>((resolveClose, rejectClose) => {
          server.close((error) => (error ? rejectClose(error) : resolveClose()));
          server.closeAllConnections();
        }),
    });
    const { lan, store } = loadFetch(fetch, cryptoSequence());
    seedCredentials(store);
    const loopDevice = { id: "cam1", protocol: "onvif", host: loopOrigin };

    await expect(
      lan.onvif.fetchSnapshot(loopDevice, `${loopOrigin}/snapshot.jpg?channel=1&quality=high`),
    ).rejects.toMatchObject({ code: "http" });

    expect(requests).toHaveLength(2);
    expect(requests.some((request) => request.url === "/other")).toBe(false);
  });

  it("preserves the pre-existing initial Basic redirect behavior", async () => {
    const requests: Array<{ url: string; authorization: string }> = [];
    const server = createServer((req, res) => {
      const authorization = String(req.headers.authorization || "");
      requests.push({ url: req.url || "", authorization });
      if (req.url === "/other") {
        res.writeHead(200, { "content-type": "image/jpeg" });
        res.end(Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
        return;
      }
      res.writeHead(302, { Location: "/other" });
      res.end();
    });
    await new Promise<void>((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
    const loopOrigin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    running.push({
      close: () =>
        new Promise<void>((resolveClose, rejectClose) => {
          server.close((error) => (error ? rejectClose(error) : resolveClose()));
          server.closeAllConnections();
        }),
    });
    const { lan, store } = loadFetch(fetch, cryptoSequence());
    seedCredentials(store);
    const loopDevice = { id: "cam1", protocol: "onvif", host: loopOrigin };

    const image = await lan.onvif.fetchSnapshot(
      loopDevice,
      `${loopOrigin}/snapshot.jpg?channel=1&quality=high`,
    );

    expect(Array.from(image.bytes)).toEqual([0xff, 0xd8, 0xff, 0xd9]);
    expect(requests.map((request) => request.url)).toEqual([
      "/snapshot.jpg?channel=1&quality=high",
      "/other",
    ]);
    expect(requests[0].authorization).toMatch(/^Basic /);
  });

  it("rejects a bare trailing query delimiter before any wire request", async () => {
    const requests: Array<{ url: string; authorization: string }> = [];
    const server = createServer((req, res) => {
      requests.push({ url: req.url || "", authorization: String(req.headers.authorization || "") });
      res.writeHead(200, { "content-type": "image/jpeg" });
      res.end(Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
    });
    await new Promise<void>((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
    const loopOrigin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    running.push({
      close: () =>
        new Promise<void>((resolveClose, rejectClose) => {
          server.close((error) => (error ? rejectClose(error) : resolveClose()));
          server.closeAllConnections();
        }),
    });
    const { lan, store } = loadFetch(fetch, cryptoSequence());
    seedCredentials(store);
    const loopDevice = { id: "cam1", protocol: "onvif", host: loopOrigin };

    await expect(
      lan.onvif.fetchSnapshot(loopDevice, `${loopOrigin}/snapshot.jpg?`),
    ).rejects.toMatchObject({ code: "unsafe-url" });

    expect(requests).toHaveLength(0);
  });
});
