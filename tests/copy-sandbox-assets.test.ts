import {
  chmodSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { ASSET_MODE, ASSET_TARGETS, copySandboxAssets, packageAndroidRuntimes } = require("../scripts/copy-sandbox-assets.js") as {
  ASSET_MODE: number;
  ASSET_TARGETS: Array<{ packageDir: string[]; relativeDir: string; files: string[] }>;
  copySandboxAssets: (root: string) => void;
  packageAndroidRuntimes: (root: string, wheel: string) => void;
};

const tempRoots: string[] = [];

afterEach(() => {
  for (const dir of tempRoots.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Build a hermetic fixture with executable (0755) sources so the test fails
// whenever the copy step stops normalizing permissions.
function makeFixture(): string {
  const root = mkdtempSync(join(tmpdir(), "proofpath-sandbox-assets-"));
  tempRoots.push(root);

  for (const target of ASSET_TARGETS) {
    const fromDir = join(root, "node_modules", ...target.packageDir);
    mkdirSync(fromDir, { recursive: true });

    for (const file of target.files) {
      const source = join(fromDir, file);
      writeFileSync(source, "// fixture asset");
      chmodSync(source, 0o755);
    }
  }

  return root;
}

function outputPaths(root: string): string[] {
  const outputRoots = [join(root, "public"), join(root, "android", "app", "src", "main", "assets")];
  return outputRoots.flatMap((outputRoot) =>
    ASSET_TARGETS.flatMap((target) =>
      target.files.map((file) => join(outputRoot, target.relativeDir, file))
    )
  );
}

// Windows cannot represent POSIX file modes (every writable file reports 0666
// and chmod is advisory), so mode equality is only assertable where chmod is
// real. Content and idempotency stay asserted on every platform.
const MODE_ASSERTABLE = process.platform !== "win32";

function expectAssetMode(path: string): void {
  if (MODE_ASSERTABLE) {
    expect(statSync(path).mode & 0o777).toBe(ASSET_MODE);
  }
}

describe("copy-sandbox-assets", () => {
  it("copies every asset into both output roots with mode 644", () => {
    const root = makeFixture();

    copySandboxAssets(root);

    const outputs = outputPaths(root);

    expect(outputs.length).toBeGreaterThan(0);
    for (const output of outputs) {
      expectAssetMode(output);
      expect(readFileSync(output, "utf8")).toBe("// fixture asset");
    }
  });

  it("is idempotent: a second run keeps mode 644 and stable content", () => {
    const root = makeFixture();

    copySandboxAssets(root);
    const outputs = outputPaths(root);
    const before = outputs.map((output) => readFileSync(output, "utf8"));

    copySandboxAssets(root);

    for (const [index, output] of outputs.entries()) {
      expectAssetMode(output);
      expect(readFileSync(output, "utf8")).toBe(before[index]);
    }
  });

  // Creating a file symlink requires admin/developer mode on Windows; the
  // replace-through-symlink safety property is exercised on POSIX and CI.
  it.skipIf(process.platform === "win32")("replaces a pre-existing symlink at the destination with a real 644 file", () => {
    const root = makeFixture();

    const outside = join(root, "outside-secret.txt");
    writeFileSync(outside, "do not overwrite");

    const victim = outputPaths(root)[0];
    mkdirSync(join(victim, ".."), { recursive: true });
    symlinkSync(outside, victim);

    copySandboxAssets(root);

    expect(lstatSync(victim).isSymbolicLink()).toBe(false);
    expect(statSync(victim).mode & 0o777).toBe(ASSET_MODE);
    expect(readFileSync(victim, "utf8")).toBe("// fixture asset");
    expect(readFileSync(outside, "utf8")).toBe("do not overwrite");
  });
});

it("ships deterministic, Android-only byte maps for otherwise unreadable file-origin assets", () => {
  const root = makeFixture();
  copySandboxAssets(root);
  const files = join(root, "android/app/src/main/assets/sandbox-assets");
  const wheel = "sqlite3-locked.whl";
  writeFileSync(join(files, "pyodide", wheel), Buffer.from([0, 255, 128, 1]));
  packageAndroidRuntimes(root, wheel);
  for (const [directory, expected] of [
    ["pyodide", ["pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json", wheel]],
    ["sql.js", ["sql-wasm.wasm"]]
  ] as const) {
    const script = join(files, directory, "proofpath-data.js");
    const original = readFileSync(script, "utf8");
    const data = JSON.parse(original.slice(original.indexOf("=") + 1, original.lastIndexOf(";")));
    expect(Object.keys(data)).toEqual(expected);
    for (const name of expected) {
      expect(Buffer.from(data[name], "base64")).toEqual(readFileSync(join(files, directory, name)));
    }
    packageAndroidRuntimes(root, wheel);
    expect(readFileSync(script, "utf8")).toEqual(original);
    expectAssetMode(script);
    expect(() => statSync(join(root, "public/sandbox-assets", directory, "proofpath-data.js"))).toThrow();
  }
});
