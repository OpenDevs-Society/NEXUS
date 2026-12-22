import { createRequire } from "node:module";
import { join, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { extractIntent } from "./pipeline.js";

const { insideRoot, removeAll } = createRequire(import.meta.url)(
  "../../../scripts/script-utils.cjs",
) as {
  insideRoot: (root: string, urlPath: string) => string | null;
  removeAll: (text: string, pattern: RegExp, replacement?: string) => string;
};

describe("script-utils", () => {
  const root = resolve("some-root");

  it("keeps requests inside the served folder", () => {
    expect(insideRoot(root, "/a/b.html")).toBe(join(root, "a", "b.html"));
    for (const path of ["/../secret", "/a/../../secret", "/..\\..\\secret", "..%2f..", "/"]) {
      const file = insideRoot(root, path);
      expect(file === null || file.startsWith(root + sep)).toBe(true);
    }
  });

  it("removes until nothing matches", () => {
    expect(removeAll("<<b>b>x", /<b>/g)).toBe("x");
  });
});

describe("rename sentences after bounding the patterns", () => {
  it('still understands "X\'ya Y de"', () => {
    expect(extractIntent("lambaya'ya Güneş de")).toMatchObject({
      name: "home.rename",
      slots: { deviceRef: "lambaya", newName: "Güneş" },
    });
  });

  it("answers a very long input quickly", () => {
    const started = Date.now();
    extractIntent(`rename ${" ".repeat(20000)}x${"'a ".repeat(5000)}`);
    expect(Date.now() - started).toBeLessThan(2000);
  });
});
