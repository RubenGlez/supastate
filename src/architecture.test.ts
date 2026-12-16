/**
 * @jest-environment node
 */
import { buildSync } from "esbuild";
import { readFileSync } from "fs";
import { join } from "path";

const root = join(__dirname, "..");

function bundle(): string {
  const result = buildSync({
    entryPoints: [join(root, "src/index.ts")],
    bundle: true,
    minify: true,
    format: "esm",
    write: false,
  });
  return result.outputFiles[0].text;
}

describe("distribution constraints", () => {
  it("keeps the minified bundle under 3kb", () => {
    const size = Buffer.byteLength(bundle());
    expect(size).toBeLessThan(3000);
  });

  it("declares no runtime dependencies, so the ESM build runs from a CDN script tag", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    expect(pkg.dependencies ?? {}).toEqual({});
    expect(pkg.peerDependencies ?? {}).toEqual({});
  });
});
