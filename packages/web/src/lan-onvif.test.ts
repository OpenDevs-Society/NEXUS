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
 * HTTP Digest-only authentication are intentionally outside this vertical slice.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SOURCE = readFileSync(resolve(ROOT, "src/app/lan-connectors.js"), "utf8");
const PAIR_SOURCE = readFileSync(resolve(ROOT, "src/app/pair-page.js"), "utf8");

const b64encode = (value: string) => Buffer.from(value, "binary").toString("base64");
const b64decode = (value: string) => Buffer.from(value, "base64").toString("binary");

function load(handler: (opts: any) => any = () => ({ status: 404, text: "" })) {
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
    webcrypto,
    b64encode,
    b64decode,
  );
  return { lan: win.nexusLan, calls, store, win };
}

function loadFetch(fetchImpl: typeof fetch) {
  const store = new Map<string, string>();
  const win: any = {
    nexusGetItem: (key: string) => store.get(key) ?? null,
    nexusSetItem: (key: string, value: string) => void store.set(key, String(value)),
  };
  new Function("window", "fetch", "crypto", "btoa", "atob", SOURCE)(
    win,
    fetchImpl,
    webcrypto,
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
    expect(calls.some((call) => String(call.url).includes("example.com"))).toBe(false);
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
