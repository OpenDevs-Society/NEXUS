import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Kamera canlı anlık görüntü (nexus-multi-video.html): HTTP anlık görüntü
 * yolları denenir; gizlilik modundaki kameradan ASLA görüntü çekilmez;
 * yol bulunamazsa dürüst etiket gösterilir (RTSP varmış gibi davranılmaz).
 */
const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "src", "app");
const PAGE =
  readFileSync(resolve(APP, "nexus-multi-video.html"), "utf8") +
  readFileSync(resolve(APP, "nexus-multi-video-page.js"), "utf8");

describe("kamera anlık görüntü", () => {
  it("gizli moddaki kameradan görüntü çekilmez (host gizlilikte null)", () => {
    expect(PAGE).toContain("d?.state?.privacy ?? d?.fields?.privacy");
    expect(PAGE).toContain("snapHostOf");
    // snapAll gizlilik modunu atlar
    expect(PAGE).toContain("if (host && !privacy && allowed(d)) snapTick");
  });

  it("yollar sırayla denenir; masaüstünde ikili köprü, web'de img kullanılır", () => {
    expect(PAGE).toContain("'/snapshot.jpg'");
    expect(PAGE).toContain("'/cgi-bin/snapshot.cgi'");
    expect(PAGE).toContain("binary: true");
    expect(PAGE).toContain("nexusDesktop");
    expect(PAGE).toContain("data-snap");
  });

  it("tüm yollar başarısızsa dürüst etiket; RTSP iddiası yok", () => {
    expect(PAGE).toContain("Görüntü alınamadı");
    expect(PAGE).not.toContain("RTSP akışı yakında");
    expect(PAGE).toContain("RTSP akışı cihaz uygulamasında");
  });
});

const PAGE_SCRIPT = readFileSync(resolve(APP, "nexus-multi-video-page.js"), "utf8");

type CameraHarnessOptions = {
  privacy?: boolean;
  livePrivacy?: boolean;
  host?: string;
  protocol?: string;
  fetchSnapshot?: (device: any, uri: string) => Promise<any>;
  desktopHttp?: (opts: any) => Promise<any>;
};

function loadCamera(options: CameraHarnessOptions = {}) {
  const attributes: Record<string, string> = {};
  const img = {
    classList: { remove: () => {}, add: () => {} },
    setAttribute: (key: string, value: string) => {
      attributes[key] = String(value);
    },
    getAttribute: (key: string) => attributes[key] ?? null,
    removeAttribute: (key: string) => {
      delete attributes[key];
    },
  };
  const label = { textContent: "" };
  const list = {
    innerHTML: "",
    querySelector: (selector: string) => (selector.includes("data-snap-label") ? label : img),
  };
  const empty = { classList: { remove: () => {} } };
  const count = { textContent: "" };
  const document = {
    getElementById: (id: string) =>
      id === "camera-list"
        ? list
        : id === "camera-empty"
          ? empty
          : id === "camera-count"
            ? count
            : null,
  };
  const device = {
    id: "cam1",
    name: "Test Camera",
    host: options.host || "http://192.168.1.34:8080/onvif/device_service",
    protocol: options.protocol || "onvif",
    kind: "camera",
    caps: ["camera", "snapshot"],
    options: { snapshotUri: "http://192.168.1.34:8080/discovered.jpg" },
    state: { privacy: options.livePrivacy },
    fields: { privacy: options.privacy === true },
  };
  const NX = {
    kindOf: () => "camera",
    escapeHtml: (value: unknown) => String(value),
    statusOf: () => ({ text: "Çevrimiçi" }),
    deviceUrl: () => "#device",
    imageUrl: () => "camera.png",
  };
  const fetchCalls: string[] = [];
  const desktopCalls: any[] = [];
  const urlCalls: string[] = [];
  let imageCalls = 0;
  let intervalCallback: (() => void) | null = null;
  const win: any = {
    NX,
    nexusLan: {
      addressError: (value: string) =>
        new URL("http://" + value).hostname === "example.com" ? new Error("public") : null,
      onvif: {
        snapshotUrl: (current: any) => {
          urlCalls.push(current.options.snapshotUri);
          return current.options.snapshotUri;
        },
        fetchSnapshot: (current: any, uri: string) => {
          fetchCalls.push(uri);
          return options.fetchSnapshot
            ? options.fetchSnapshot(current, uri)
            : Promise.resolve({
                bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]),
                contentType: "image/jpeg",
              });
        },
      },
    },
    addEventListener: () => {},
  };
  if (options.desktopHttp)
    win.nexusDesktop = {
      http: (opts: any) => {
        desktopCalls.push(opts);
        return options.desktopHttp!(opts);
      },
    };
  class FakeImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor() {
      imageCalls++;
    }
    set src(_value: string) {
      queueMicrotask(() => this.onerror?.());
    }
  }
  let blobCounter = 0;
  const URLMock = {
    createObjectURL: () => `blob:camera-${++blobCounter}`,
    revokeObjectURL: () => {},
  };
  new Function(
    "window",
    "document",
    "NX",
    "nexusGetItem",
    "lucide",
    "setInterval",
    "clearInterval",
    "setTimeout",
    "URL",
    "Image",
    PAGE_SCRIPT,
  )(
    win,
    document,
    NX,
    () => JSON.stringify([device]),
    { createIcons: () => {} },
    (callback: () => void) => {
      intervalCallback = callback;
      return 1;
    },
    () => {},
    () => 1,
    URLMock,
    FakeImage,
  );
  return {
    fetchCalls,
    desktopCalls,
    urlCalls,
    img: attributes,
    label,
    list,
    imageCalls: () => imageCalls,
    tick: () => intervalCallback?.(),
  };
}

async function flushCamera() {
  for (let index = 0; index < 40; index++) await Promise.resolve();
}

describe("kamera ONVIF davranışları", () => {
  it("keşfedilen ONVIF URI'sini tercih eder ve JPEG byte'larını gösterir", async () => {
    const camera = loadCamera();
    await flushCamera();
    expect(camera.fetchCalls).toEqual(["http://192.168.1.34:8080/discovered.jpg"]);
    expect(camera.desktopCalls).toHaveLength(0);
    expect(camera.img.src).toBe("blob:camera-1");
    expect(camera.label.textContent).toBe("Canlı anlık görüntü");
  });

  it("güncel gizlilik durumu eski kaydın önüne geçer", async () => {
    const camera = loadCamera({ livePrivacy: true, privacy: false });
    await flushCamera();
    expect(camera.urlCalls).toHaveLength(0);
    expect(camera.fetchCalls).toHaveLength(0);
    expect(camera.desktopCalls).toHaveLength(0);
    expect(camera.imageCalls()).toBe(0);
  });

  it("gizlilik modunda URI çözmez ve hiçbir ağ transports kullanmaz", async () => {
    const camera = loadCamera({ privacy: true });
    await flushCamera();
    expect(camera.urlCalls).toHaveLength(0);
    expect(camera.fetchCalls).toHaveLength(0);
    expect(camera.desktopCalls).toHaveLength(0);
    expect(camera.imageCalls()).toBe(0);
    expect(camera.list.innerHTML).toContain("GİZLİLİK MODU");
  });

  it("ONVIF görüntüsü başarısızsa mevcut HTTP yol tahminlerine düşer", async () => {
    const camera = loadCamera({
      fetchSnapshot: () => Promise.reject(new Error("discovery failed")),
      desktopHttp: () => Promise.resolve({ status: 404, text: "" }),
    });
    await flushCamera();
    expect(camera.fetchCalls).toEqual(["http://192.168.1.34:8080/discovered.jpg"]);
    expect(camera.desktopCalls).toHaveLength(1);
    expect(camera.desktopCalls[0].url).toBe("http://192.168.1.34:8080/snapshot.jpg");
    for (let index = 0; index < 4; index++) {
      camera.tick();
      await flushCamera();
    }
    expect(camera.desktopCalls.length).toBeGreaterThanOrEqual(5);
    expect(camera.desktopCalls.every((call) => call.binary === true)).toBe(true);
    expect(camera.label.textContent).toContain("Görüntü alınamadı");
  });

  it("genel ağdaki kayıtlı kamera adresi native/image transportsına kaçmaz", async () => {
    const camera = loadCamera({ host: "http://example.com/camera", protocol: "generic" });
    await flushCamera();
    expect(camera.fetchCalls).toHaveLength(0);
    expect(camera.desktopCalls).toHaveLength(0);
    expect(camera.imageCalls()).toBe(0);
    expect(camera.list.innerHTML).toContain("Canlı görüntü cihaz uygulamasında");
  });
});
