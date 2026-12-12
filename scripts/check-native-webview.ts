/**
 * Replay the native bridge script against the packaged Android assets under
 * Chromium's file-origin restrictions. This does not qualify Android itself.
 * Run after npm ci and Playwright browser installation.
 */
import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import {
  createNativeWebViewRunnerHtml, NATIVE_ANDROID_SANDBOX_BASE_URL, parseNativeWebViewRunnerMessage,
  validateNativeWebViewResult, type NativeWebViewRunnerRequest
} from "../src/sandbox/native-webview-runner";
import type { RunnerLanguage } from "../src/domain/types";

const examples: [RunnerLanguage, string, string][] = [
  ["javascript", "console.log(null, undefined)", "null undefined"],
  ["typescript", 'const item: { result: string } = { result: "hello" }; console.log(item.result)', "hello"],
  ["sql", "SELECT 2 + 3;", "5"],
  ["python", 'import sqlite3\nprint(sqlite3.connect(":memory:").execute("SELECT 2+3").fetchone()[0])', "5"]
];

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const temporary = mkdtempSync(join(tmpdir(), "proofpath-webview-"));
  try {
    const index = join(temporary, "sandbox.html");
    const assets = pathToFileURL(resolve("android/app/src/main/assets")).href + "/";
    writeFileSync(index, createNativeWebViewRunnerHtml().replaceAll(NATIVE_ANDROID_SANDBOX_BASE_URL, assets));
    for (const [language, code, expected] of examples) {
      const page = await browser.newPage({ offline: true });
      const unexpected: string[] = [];
      page.on("request", req => { if (!req.url().startsWith("file:")) unexpected.push(req.url()); });
      await page.addInitScript(`
        window.sandboxMessages = [];
        window.ReactNativeWebView = { postMessage: data => window.sandboxMessages.push(data) };
      `);
      await page.goto(pathToFileURL(index).href);
      const request: NativeWebViewRunnerRequest = {
        lessonId: "file-origin-check", requestId: language, now: new Date().toISOString(), runMode: "run_file", code,
        spec: { language, instructions: "", starterCode: code, visibleTests: [], hiddenTests: [],
          expectedOutput: [], timeoutMs: 4000, allowNetwork: false }
      };
      const payload = JSON.stringify({ type: "run", request });
      const started = Date.now();
      await page.evaluate(`window.ProofPathSandbox.preload({language: "${language}"});
        window.ProofPathSandbox.run(${JSON.stringify(payload)})`);
      const result = await page.waitForFunction(
        'window.sandboxMessages.find(message => JSON.parse(message).type === "sandbox-result")',
        undefined, { timeout: 60000 }
      );
      const parsed = parseNativeWebViewRunnerMessage(String(await result.jsonValue()));
      assert.equal(parsed?.type, "sandbox-result");
      assert.deepEqual(validateNativeWebViewResult(parsed.attempt, request, parsed.requestId), { ok: true });
      assert.equal(parsed.attempt.passed, true, parsed.attempt.stderr);
      assert.equal(parsed.attempt.stdout.trim(), expected);
      assert.deepEqual(unexpected, []);
      console.log(language, "offline Chromium file-origin bridge passed", Date.now() - started, "ms");
      await page.close();
    }
  } finally {
    await browser.close();
    rmSync(temporary, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
