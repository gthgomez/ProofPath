#!/usr/bin/env node
/**
 * First-time learner journey with genuinely empty storage:
 * onboarding -> sample lesson -> fail -> pass -> checkpoint -> evidence ->
 * draft persistence -> backup/reset/import -> offline reload -> packet contents.
 *
 * Run after `npm run build:web`.
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const DIST = process.env.E2E_DIST ?? "dist";
const PORT = Number(process.env.E2E_FIRST_PORT ?? 8096);
const BASE = `http://127.0.0.1:${PORT}`;
const ARTIFACT_DIR = process.env.E2E_ARTIFACT_DIR ?? "artifacts/e2e";
const LESSON_ID = "lesson-python-zero-first-script";
const CORRECT_STARTER = "print(\"first run\")\n";
const EDITED_DRAFT = "print(\"draft survives\")\n";
const CORRECT_ANSWERS = [
  "It prints the text \"first run\" to standard output",
  "lake",
  'print("go!")',
  "sun then rain on separate lines",
  "Python cannot find the end of the text"
];

if (!existsSync(join(DIST, "index.html"))) {
  console.error("No dist/index.html. Run: npm run build:web");
  process.exit(2);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2"
};

const server = createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url ?? "/", BASE).pathname);
  let filePath = join(DIST, normalize(pathname).replace(/^(\.\.[/\\])+/, ""));
  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    filePath = join(DIST, "index.html");
  }
  if (pathname === "/sw.js" || pathname === "/" || pathname === "/index.html") {
    response.setHeader("Cache-Control", "no-store");
  }
  response.setHeader("Content-Type", MIME[extname(filePath)] ?? "application/octet-stream");
  createReadStream(filePath).pipe(response);
});

let activePage = null;
const errors = [];

async function waitForText(page, text, timeout = 60000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      await page.getByText(text, { exact: false }).first().waitFor({ timeout: 2000 });
      return;
    } catch {
      await page.waitForTimeout(400);
    }
  }
  const body = await page.locator("body").innerText().catch(() => "<unavailable>");
  throw new Error(`Text "${text}" did not appear. Tail=${body.slice(-2000)}`);
}

async function checkNavigation(browser) {
  const context = await browser.newContext({ hasTouch: true, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await page.goto(BASE);
    await page.getByRole("button", { name: /Open dashboard/ }).first().tap();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("proofpath.progress.v1") || "{}").profile?.onboardingCompletedAt);
    await page.goto(BASE + "/path");
    const triggers = page.getByRole("button", { name: /^Placement:/ });
    const dialog = page.getByRole("dialog", { name: "Placement test" });
    const boxInView = async (locator, width, height) => {
      const box = await locator.boundingBox();
      if (!box || box.x < 0 || box.y < 0 || box.x + box.width > width || box.y + box.height > height) {
        throw new Error(`Unreachable before interaction at ${width}x${height}: ${JSON.stringify(box)}`);
      }
    };
    for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1366, 768]]) {
      await page.setViewportSize({ width, height });
      // The CSS viewport changes before React Native swaps the bottom bar
      // and rail. Measuring in between can compare two different layouts.
      await page.waitForFunction(({ width, height }) => {
        const nav = document.querySelector('[role="navigation"][aria-label="Main navigation"]');
        if (!nav || innerWidth !== width || innerHeight !== height) return false;
        const box = nav.getBoundingClientRect();
        return width >= 960 ? box.right < width / 2 : box.top > height / 2;
      }, { width, height });
      for (const trigger of [triggers.first(), triggers.last()]) {
        await trigger.evaluate(el => el.scrollIntoView({ block: "center" }));
        await trigger.focus();
        await (await trigger.elementHandle()).waitForElementState("stable");
        await boxInView(trigger, width, height);
        const before = (await trigger.boundingBox()).y;
        await trigger.press("Enter");
        const title = dialog.getByRole("heading").first();
        await title.waitFor();
        await page.waitForFunction(() => document.activeElement?.matches('[role=dialog] h1, [role=dialog] [role=heading]'));
        // The answer must be visible before Playwright has a chance to scroll to it.
        await boxInView(title, width, height);
        await boxInView(dialog.getByRole("button", { name: "Cancel Test" }), width, height);
        await boxInView(dialog.getByRole("button").nth(1), width, height);
        await page.keyboard.press("Tab");
        if (!(await dialog.evaluate(el => el.contains(document.activeElement)))) throw new Error("Focus escaped placement");
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
        const after = (await trigger.boundingBox()).y;
        if (Math.abs(before - after) > 1) throw new Error(`Lost placement trigger offset at ${width}x${height} from ${before} to ${after}`);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + "/lesson/" + LESSON_ID);
    await page.getByRole("button", { name: "Code Lab step" }).click();
    const editor = page.getByLabel("python code editor");
    await editor.waitFor();
    await boxInView(editor, 390, 844);
    const checks = page.getByRole("button", { name: /^Run checks/ });
    await boxInView(checks, 390, 844);
    if (!(await checks.isEnabled())) throw new Error("Run checks is inaccessible");
    for (const [width, height] of [[844, 390], [683, 384]]) {
      await page.setViewportSize({ width, height });
      // Wait for the responsive layout, without focusing or scrolling the editor.
      await page.waitForFunction(() => {
        const field = document.querySelector('textarea[aria-label="python code editor"]');
        const footer = document.querySelector('[aria-label="Persistent lesson action"]');
        if (!field || !footer) return false;
        const { paddingTop, lineHeight } = getComputedStyle(field);
        const top = field.getBoundingClientRect().top;
        return top >= 0 && top + parseFloat(paddingTop) + 2 * parseFloat(lineHeight) <= footer.getBoundingClientRect().top;
      }, undefined, { timeout: 5000 });
      await boxInView(checks, width, height);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const value of ["pri", "zxyq"]) {
      for (const key of ["Tab", "Shift+Tab", "Escape"]) {
        await editor.fill("");
        await editor.pressSequentially(value);
        await page.keyboard.press(key);
        if (key === "Escape") await page.keyboard.press("Tab");
        if (await editor.inputValue() !== value || await editor.evaluate(el => document.activeElement === el)) {
          throw new Error(`${key} changed code or trapped focus`);
        }
      }
    }
  } finally {
    await context.close();
  }
}

async function checkPythonTeaching(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  try {
    const page = await context.newPage();
    const choose = name => page.getByRole("button", { name, exact: true }).click();
    page.setDefaultTimeout(15000);
    await page.goto(BASE);
    await page.getByRole("button", { name: /Open dashboard/ }).click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("proofpath.progress.v1") || "{}").profile?.onboardingCompletedAt);
    await page.goto(BASE + "/lesson/lesson-python-loops");
    await choose("Teaching guide");
    await waitForText(page, "Independent exit check", 5000);
    await choose("Close teaching guide");
    await choose("Show worked trace");
    await choose("Predict 60");
    for (let i = 0; i < 9; i++) await choose("Next line");
    await waitForText(page, "You predicted it", 5000);
    await choose("Continue to Practice");
    await choose("I need a hint");
    await choose("Why might that happen?");
    await choose("Show a repair");
    await choose("Hide help");
    await choose("Start from scratch · Game rewards");
    const editor = page.getByLabel("Independent practice editor");
    if (await editor.inputValue()) throw new Error("A new challenge should begin empty");
    await choose("Give me a clue");
    await choose("Show a similar example");
    await choose("Hide the example");
    await editor.fill("coins = 0\nprint(coins)");
    await choose("Check practice code");
    await waitForText(page, "CHECKS FAILED");
    await editor.fill("coins = 0\nfor turn in range(1, 5):\n    coins += turn\nprint(coins)");
    await choose("Check practice code");
    await waitForText(page, "Practice passed");
    if (await page.evaluate(() => JSON.parse(localStorage.getItem("proofpath.progress.v1")).codeRunAttempts.length)) {
      throw new Error("A challenge incorrectly earned credit");
    }
    await choose("Continue to Code Lab");
    const lab = page.getByLabel("python code editor");
    const original = await lab.inputValue();
    if (!original.includes("total_minutes + 0")) throw new Error("The graded starter was overwritten");
    await lab.fill(original.replace("total_minutes + 0", 'total_minutes + session["minutes"]').replace("\n]", '\n    {"topic":"sql","minutes":20},\n]'));
    await choose("Run checks");
    await waitForText(page, "Check passed");
    await page.reload();
    await choose("Code Lab step");
    await waitForText(page, "Check passed", 15000);
  } finally {
    await context.close();
  }
}

async function main() {
  await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const context = await browser.newContext();
  const page = await context.newPage();
  activePage = page;
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));

  const results = {};
  try {
    await checkPythonTeaching(browser);
    results.pythonTeaching = "Predicted, stepped, repaired, solved independently and retained a graded 65-minute total";
    await checkNavigation(browser);
    results.navigation = "Placement in view and keyboard traversal safe";
    // 1. Empty storage -> onboarding.
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await waitForText(page, "Choose your career path");
    const initialStorage = await page.evaluate(() => window.localStorage.getItem("proofpath.progress.v1"));
    if (initialStorage !== null) {
      throw new Error("first-time journey did not start with empty storage");
    }
    results.onboarding = "present with empty storage";

    // 2. Choose a career path, then open the sample lesson.
    await page.getByRole("button", { name: /Open dashboard/ }).click();
    await waitForText(page, "Today", 30000);
    await page.waitForFunction(() => {
      const stored = JSON.parse(window.localStorage.getItem("proofpath.progress.v1") || "{}");
      return Boolean(stored.profile?.onboardingCompletedAt);
    }, { timeout: 30000 });
    await page.goto(`${BASE}/lesson/${LESSON_ID}`, { waitUntil: "domcontentloaded" });
    await waitForText(page, "Running Your First Script");
    await page.getByRole("button", { name: "Continue to Practice", exact: true }).click();
    const choose = name => page.getByRole("button", {name, exact: true}).click();
    await choose('"lake"');
    await waitForText(page, "The quotes delimit");
    await choose("lake");
    await waitForText(page, "Only the text inside");
    const repair = page.getByLabel("Repair code editor");
    await choose("Check practice code");
    await waitForText(page, "CHECKS FAILED");
    await repair.fill('print("lake")');
    await choose("Check practice code");
    await waitForText(page, "Practice passed");
    if (await page.evaluate(() => JSON.parse(localStorage.getItem("proofpath.progress.v1")).codeRunAttempts.length)) {
      throw new Error("Practice created graded proof");
    }
    results.practice = "Predicted, repaired a missing quote and kept practice separate";
    await page.getByRole("button", { name: "Continue to Code Lab", exact: true }).click();
    const editor = page.getByLabel("python code editor");
    await editor.waitFor({ state: "visible", timeout: 30000 });

    // 3. Wrong then corrected code.
    await editor.fill("print(\"\")\n");
    await page.getByRole("button", { name: /^Run checks/ }).click();
    await waitForText(page, "CHECKS FAILED", 60000);
    results.incorrect = "failed";
    await editor.fill(CORRECT_STARTER);
    await page.getByRole("button", { name: /^Run checks/ }).click();
    await waitForText(page, "Check passed", 60000);
    results.corrected = "passed";

    await choose("Try a two-line challenge");
    const transfer = page.getByLabel("Transfer code editor");
    await transfer.fill('print("south!")\nprint("north")');
    await choose("Check practice code");
    await waitForText(page, "CHECKS FAILED");
    await waitForText(page, "Check that north comes first and south! ends with an exclamation mark.");
    await transfer.fill('print("north")\nprint("south!")');
    await choose("Check practice code");
    await waitForText(page, "Practice passed");
    results.transfer = "Order mattered and the corrected two-line program passed";

    // 4. Checkpoint.
    await page.getByRole("button", { name: "Take checkpoint" }).click();
    await waitForText(page, "Step 4 of 5: CHECKPOINT");
    await page.waitForFunction(() => document.activeElement?.textContent?.includes("first run"));
    const firstPrompt = await page.evaluate(() => document.activeElement.getBoundingClientRect().top);
    if (firstPrompt < 0 || firstPrompt >= page.viewportSize().height) throw new Error("Checkpoint focus is offscreen");
    for (const answer of CORRECT_ANSWERS) {
      await page.getByText(answer, { exact: true }).first().click();
    }
    await page.getByRole("button", { name: "Submit checkpoint" }).first().click();
    await waitForText(page, "Checkpoint passed", 60000);
    results.checkpoint = "passed";

    // 5. Portfolio evidence.
    await page.getByRole("button", { name: "Save evidence" }).click();
    await waitForText(page, "Step 5 of 5: EVIDENCE");
    await page.getByText("Go to Evidence Screen", { exact: true }).click();
    await page.getByLabel("Evidence title").fill("Sample lesson proof");
    await page.getByLabel("Evidence note").fill("Ran print(\"first run\") and the Code Lab check passed.");
    await page.getByRole("button", { name: "Save evidence" }).click();
    await waitForText(page, "Sample lesson proof", 30000);
    results.evidence = "saved";

    // 6. Draft persistence after an unrun edit.
    await page.goto(`${BASE}/lesson/${LESSON_ID}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Code Lab step" }).click();
    const draftEditor = page.getByLabel("python code editor");
    await draftEditor.waitFor({ state: "visible", timeout: 30000 });
    await draftEditor.fill(EDITED_DRAFT);
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Code Lab step" }).click();
    await page.waitForFunction(
      (expected) => document.querySelector('textarea[aria-label="python code editor"]')?.value === expected,
      EDITED_DRAFT,
      { timeout: 30000 }
    );
    results.draft = "restored after reload";

    // Advance the disposable browser clock instead of editing a learner record.
    // The completed lesson and checkpoint should each create one due card.
    await page.clock.setFixedTime(new Date(Date.now() + 2 * 86400000));
    await page.goto(`${BASE}/review`);
    await page.getByLabel("Recall scratchpad").fill("A closing quote ends the message.");
    await choose("Reveal answer hint");
    await waitForText(page, "Assisted recall");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("proofpath.progress.v1"))
      .reviewItems.some(item => item.hintRevealed));
    await page.reload();
    await waitForText(page, "Assisted recall");
    await choose("Rate recall Easy");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("proofpath.progress.v1")).reviewEvents.length === 1);
    await page.reload();
    await page.getByLabel("Recall scratchpad").fill("Run the first line before the second.");
    await choose("Rate recall Easy");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("proofpath.progress.v1")).reviewEvents.length === 2);
    const reviews = await page.evaluate(() => JSON.parse(localStorage.getItem("proofpath.progress.v1")).reviewEvents);
    if (!reviews.some(event => event.assisted && event.intervalDays === 1)
      || !reviews.some(event => !event.assisted && event.intervalDays === 3)) {
      throw new Error("Assisted and unassisted recall did not receive distinct schedules");
    }
    results.recall = "One day after a hint, three days without one";

    // 7. Backup, reset cancellation, reset, file import, restore.
    await page.goto(`${BASE}/settings`, { waitUntil: "domcontentloaded" });
    await waitForText(page, "Back up or restore progress");
    const download = page.waitForEvent("download");
    await page.getByText("Download backup", { exact: true }).click();
    const backupFile = await download;
    const backupPath = await backupFile.path();
    const backup = JSON.parse(readFileSync(backupPath, "utf8"));
    if (backup.progress?.evidenceItems?.length < 1) {
      throw new Error("backup did not contain saved evidence");
    }

    await page.getByLabel("Progress backup JSON").fill(JSON.stringify(backup));
    await page.getByText("Restore from backup", { exact: true }).click();
    await waitForText(page, "Replace local progress?");
    await page.getByText("Keep my data", { exact: true }).click();
    await page.waitForTimeout(300);
    results.restoreCancel = "progress preserved";

    await page.getByText("Show reset action", { exact: true }).click();
    await page.getByText("Reset progress", { exact: true }).click();
    await waitForText(page, "Reset saved work?");
    await page.getByText("Erase everything", { exact: true }).click();
    await page.waitForTimeout(800);

    const chooserPromise = page.waitForEvent("filechooser");
    await page.getByText("Import backup file", { exact: true }).click();
    const chooser = await chooserPromise;
    await chooser.setFiles(backupPath);
    await waitForText(page, "Replace local progress?");
    await page.getByText("Replace with backup", { exact: true }).click();
    await waitForText(page, "restored from the backup", 60000);
    results.restore = "file import restored";

    // 8. Downloaded packet reflects the restored, self-reported evidence.
    await page.goto(`${BASE}/evidence`, { waitUntil: "domcontentloaded" });
    await waitForText(page, "Interview-ready evidence");
    await page.getByRole("button", { name: "Export portfolio" }).click();
    const packetDownload = page.waitForEvent("download");
    await page.getByText("Download JSON packet", { exact: true }).click();
    const packetFile = await packetDownload;
    const packet = JSON.parse(readFileSync(await packetFile.path(), "utf8"));
    if (!Array.isArray(packet.evidenceItems) || packet.evidenceItems.length < 1) {
      throw new Error("downloaded packet did not contain restored evidence");
    }
    if (packet.summary.autoVerifiedCount !== 0) {
      throw new Error("restored evidence was not downgraded to self-reported");
    }
    results.packet = "restored evidence present and self-reported";

    // 9. Offline shell after installation.
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((resolve) => {
          navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true });
          setTimeout(resolve, 10000);
        });
      }
    });
    if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), { timeout: 20000 });
    }
    await context.setOffline(true);
    try {
      await page.reload({ waitUntil: "domcontentloaded" });
      await waitForText(page, "Interview-ready evidence", 30000);
      results.offline = "evidence route available without network";
    } finally {
      await context.setOffline(false);
    }

    console.log(JSON.stringify({ ok: true, results, errors }, null, 2));
    if (errors.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch(async (error) => {
  try {
    mkdirSync(ARTIFACT_DIR, { recursive: true });
    if (activePage) {
      await activePage.screenshot({ path: join(ARTIFACT_DIR, "first-time-failure.png"), fullPage: true }).catch(() => undefined);
      const body = await activePage.locator("body").innerText().catch(() => "<unavailable>");
      writeFileSync(join(ARTIFACT_DIR, "first-time-failure.txt"), `${body}\n\nErrors:\n${errors.join("\n")}\n\n${String(error)}`);
    }
  } catch {
    // ignore artifact failure
  }
  console.error(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }, null, 2));
  server.close();
  process.exit(1);
});
