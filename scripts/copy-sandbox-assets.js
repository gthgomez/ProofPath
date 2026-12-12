const fs = require("node:fs");
const path = require("node:path");

const ASSET_MODE = 0o644;

// Static asset manifest: where each file ships from in node_modules and where
// it must be copied under every output root. Exported so the regression test can
// create a hermetic fixture instead of depending on the real node_modules.
const ASSET_TARGETS = [
  {
    packageDir: ["pyodide"],
    relativeDir: path.join("sandbox-assets", "pyodide"),
    files: [
      "pyodide.js",
      "pyodide.asm.js",
      "pyodide.asm.wasm",
      "python_stdlib.zip",
      "pyodide-lock.json"
    ]
  },
  {
    packageDir: ["sql.js", "dist"],
    relativeDir: path.join("sandbox-assets", "sql.js"),
    files: [
      "sql-wasm.js",
      "sql-wasm.wasm",
      "worker.sql-wasm.js"
    ]
  }
];

function copySandboxAssets(root) {
  const outputRoots = [
    path.join(root, "public"),
    path.join(root, "android", "app", "src", "main", "assets")
  ];

  for (const target of ASSET_TARGETS) {
    const fromDir = path.join(root, "node_modules", ...target.packageDir);

    for (const outputRoot of outputRoots) {
      const toDir = path.join(outputRoot, target.relativeDir);
      fs.mkdirSync(toDir, { recursive: true });

      for (const file of target.files) {
        const source = path.join(fromDir, file);
        const destination = path.join(toDir, file);

        if (!fs.existsSync(source)) {
          throw new Error(`Missing sandbox asset: ${source}`);
        }

        // Harden against a pre-placed symlink at the destination: remove it
        // first so the copy and the chmod below cannot follow the link out of
        // the output tree. Absent destinations are a no-op (ENOENT), and normal
        // files are left untouched.
        try {
          if (fs.lstatSync(destination).isSymbolicLink()) {
            fs.unlinkSync(destination);
          }
        } catch (error) {
          if (error.code !== "ENOENT") {
            throw error;
          }
        }

        fs.copyFileSync(source, destination);
        // fs.copyFileSync preserves the source file mode, and the upstream
        // node_modules assets are often 755. Force the committed 644 mode so
        // the copied output matches the index and `git status` stays clean in a
        // fresh checkout. WASM/JS assets need no executable bit.
        fs.chmodSync(destination, ASSET_MODE);
        console.log(`copied ${path.relative(root, destination)}`);
      }
    }
  }
}

// Android WebView can load a classic script from the APK, but its secure file
// origin cannot fetch WASM, standard-library archives or package files. Produce
// local data scripts during installation, never during a learner session.
function packageAndroidRuntimes(root, sqliteWheel) {
  const assets = path.join(root, "android/app/src/main/assets/sandbox-assets");
  for (const [folder, name, files] of [
    ["pyodide", "PROOFPATH_PYTHON_BYTES", ["pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json", sqliteWheel]],
    ["sql.js", "PROOFPATH_SQL_BYTES", ["sql-wasm.wasm"]]
  ]) {
    const directory = path.join(assets, folder);
    const contents = Object.fromEntries(files.map(file => [
      file, fs.readFileSync(path.join(directory, file)).toString("base64")
    ]));
    const destination = path.join(directory, "proofpath-data.js");
    // Exclusive creation after unlinking also avoids following a destination symlink.
    fs.rmSync(destination, { force: true });
    const output = fs.openSync(destination, "wx", ASSET_MODE);
    try {
      fs.writeFileSync(output, `window.${name}=${JSON.stringify(contents)};\n`);
      if (process.platform !== "win32") fs.fchmodSync(output, ASSET_MODE);
    } finally {
      fs.closeSync(output);
    }
  }
}

if (require.main === module) {
  const root = path.resolve(__dirname, "..");
  copySandboxAssets(root);
  // The npm distribution omits the extension used by the Python capstone.
  // Verify both vendored wheels against the installed Pyodide release offline.
  const { file_name, sha256 } = require("../node_modules/pyodide/pyodide-lock.json").packages.sqlite3;
  for (const folder of ["public", "android/app/src/main/assets"]) {
    const wheel = path.join(root, folder, "sandbox-assets/pyodide", file_name);
    if (require("node:crypto").createHash("sha256").update(fs.readFileSync(wheel)).digest("hex") !== sha256) {
      throw new Error("Incorrect Pyodide sqlite3 asset: " + wheel);
    }
  }
  packageAndroidRuntimes(root, file_name);
}

module.exports = { ASSET_MODE, ASSET_TARGETS, copySandboxAssets, packageAndroidRuntimes };
