#!/usr/bin/env node
// Takes documentation screenshots from a JSON manifest, with Playwright.
// Usage: node capture-screenshots.mjs <manifest.json> [--only <id>] [--allow-outside]
// The manifest format is described in references/visuals.md.
// Needs the `playwright` package resolvable from the working directory (or NODE_PATH).

import { readFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";

const USAGE = "Usage: node capture-screenshots.mjs <manifest.json> [--only <id>] [--allow-outside]";

function fail(message, code = 2) {
  console.error(message);
  process.exit(code);
}

function parseArgs(argv) {
  const options = { manifestPath: null, only: null, allowOutside: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--only") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) fail(`--only needs a shot id.\n${USAGE}`);
      options.only = value;
      i += 1;
    } else if (arg === "--allow-outside") {
      options.allowOutside = true;
    } else if (arg.startsWith("--")) {
      fail(`Unknown option ${arg}.\n${USAGE}`);
    } else if (options.manifestPath) {
      fail(`Only one manifest can be given.\n${USAGE}`);
    } else {
      options.manifestPath = arg;
    }
  }
  if (!options.manifestPath) fail(USAGE);
  return options;
}

async function loadPlaywright() {
  // Resolve from the project being documented first, then from wherever Node can find it.
  const bases = [path.join(process.cwd(), "package.json"), import.meta.url];
  for (const base of bases) {
    try {
      return createRequire(base)("playwright");
    } catch {
      // try the next base
    }
  }
  fail("Cannot find the `playwright` package. Run this from a project that has it installed.");
}

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.length > 0;
const isCount = (value) => Number.isFinite(value) && value >= 0;
const ACTIONS = ["click", "hover", "fill", "press", "wait"];
const SCHEMES = ["light", "dark", "no-preference"];

function checkViewport(value, where, problems) {
  if (value === undefined) return;
  if (!isObject(value) || !(value.width > 0) || !(value.height > 0)) {
    problems.push(`${where}: \`viewport\` must be { "width": number, "height": number }`);
  }
}

function checkSelectors(value, where, problems) {
  if (value === undefined) return;
  if (!Array.isArray(value) || !value.every(isText)) problems.push(`${where}: \`hide\` must be a list of selectors`);
}

function checkScheme(value, where, problems) {
  if (value !== undefined && !SCHEMES.includes(value)) problems.push(`${where}: \`colorScheme\` must be one of ${SCHEMES.join(", ")}`);
}

function checkActions(actions, where, problems) {
  if (actions === undefined) return;
  if (!Array.isArray(actions)) {
    problems.push(`${where}: \`actions\` must be a list`);
    return;
  }
  for (const [i, action] of actions.entries()) {
    const at = `${where}.actions[${i}]`;
    const keys = isObject(action) ? Object.keys(action) : [];
    if (keys.length !== 1 || !ACTIONS.includes(keys[0])) {
      problems.push(`${at}: give exactly one of ${ACTIONS.join(", ")}`);
      continue;
    }
    const [kind] = keys;
    const value = action[kind];
    if (kind === "wait" && !isCount(value)) problems.push(`${at}: \`wait\` is a number of milliseconds`);
    else if (kind === "fill" && !(Array.isArray(value) && value.length === 2 && isText(value[0]) && typeof value[1] === "string")) {
      problems.push(`${at}: \`fill\` is ["selector", "text"]`);
    } else if (kind !== "wait" && kind !== "fill" && !isText(value)) problems.push(`${at}: \`${kind}\` needs a value`);
  }
}

function validate(manifest) {
  if (!isObject(manifest)) return ["the manifest must be a JSON object"];
  const problems = [];
  if (manifest.baseUrl !== undefined) {
    try {
      new URL(manifest.baseUrl);
    } catch {
      problems.push("`baseUrl` is not a valid address");
    }
  }
  if (manifest.outDir !== undefined && !isText(manifest.outDir)) problems.push("`outDir` must be a path");
  if (manifest.timeout !== undefined && !isCount(manifest.timeout)) problems.push("`timeout` is a number of milliseconds");
  if (manifest.deviceScaleFactor !== undefined && !(manifest.deviceScaleFactor > 0)) problems.push("`deviceScaleFactor` must be a positive number");
  if (manifest.storageState !== undefined && !isText(manifest.storageState)) problems.push("`storageState` must be a path");
  if (manifest.channel !== undefined && !isText(manifest.channel)) problems.push("`channel` must be a browser channel name");
  checkViewport(manifest.viewport, "top level", problems);
  checkScheme(manifest.colorScheme, "top level", problems);
  checkSelectors(manifest.hide, "top level", problems);

  if (!Array.isArray(manifest.shots) || manifest.shots.length === 0) {
    problems.push("`shots` must be a non-empty list");
    return problems;
  }
  const seen = new Set();
  for (const [i, shot] of manifest.shots.entries()) {
    const where = `shots[${i}]`;
    if (!isObject(shot)) {
      problems.push(`${where}: must be an object`);
      continue;
    }
    if (!isText(shot.id) || !/^[a-z0-9][a-z0-9._-]*$/i.test(shot.id)) {
      problems.push(`${where}: \`id\` is required (letters, digits, dot, dash, underscore)`);
    } else if (seen.has(shot.id.toLowerCase())) {
      // File names differ only by case on some systems and not on others.
      problems.push(`${where}: id "${shot.id}" is used twice (ids are compared without regard to case)`);
    } else seen.add(shot.id.toLowerCase());
    if (!isText(shot.path) && !isText(shot.url)) problems.push(`${where}: give \`path\` (added to baseUrl) or \`url\``);
    if (isText(shot.path) && !manifest.baseUrl) problems.push(`${where}: \`path\` needs a top-level \`baseUrl\``);
    if (shot.url !== undefined) {
      try {
        new URL(shot.url);
      } catch {
        problems.push(`${where}: \`url\` is not a valid address`);
      }
    }
    for (const key of ["selector", "waitFor"]) {
      if (shot[key] !== undefined && !isText(shot[key])) problems.push(`${where}: \`${key}\` must be a selector`);
    }
    if (shot.padding !== undefined && !isCount(shot.padding)) problems.push(`${where}: \`padding\` is a number of pixels`);
    checkViewport(shot.viewport, where, problems);
    checkScheme(shot.colorScheme, where, problems);
    checkSelectors(shot.hide, where, problems);
    checkActions(shot.actions, where, problems);
  }
  return problems;
}

// `path` is added to `baseUrl`, keeping any path prefix the base has.
function targetOf(manifest, shot) {
  if (shot.url) return shot.url;
  const base = manifest.baseUrl.replace(/\/+$/, "");
  return `${base}/${shot.path.replace(/^\/+/, "")}`;
}

async function runActions(page, actions = []) {
  for (const action of actions) {
    if ("click" in action) await page.click(action.click);
    else if ("hover" in action) await page.hover(action.hover);
    else if ("fill" in action) await page.fill(action.fill[0], action.fill[1]);
    else if ("press" in action) await page.keyboard.press(action.press);
    else if ("wait" in action) await page.waitForTimeout(action.wait);
  }
}

// Hide what always changes, without moving the layout. One rule per selector, so a bad
// selector is reported by name and cannot switch the others off.
async function hideElements(page, selectors, warn) {
  for (const selector of selectors) {
    const matches = await page.evaluate((sel) => {
      try {
        return document.querySelectorAll(sel).length;
      } catch {
        return -1;
      }
    }, selector);
    if (matches === -1) throw new Error(`\`hide\` selector is not valid: ${selector}`);
    if (matches === 0) warn(`\`hide\` selector matched nothing: ${selector}`);
    else await page.addStyleTag({ content: `${selector} { visibility: hidden !important; }` });
  }
}

async function capture(browser, manifest, shot, outDir, warn) {
  const viewport = shot.viewport ?? manifest.viewport ?? { width: 1280, height: 800 };
  const context = await browser.newContext({
    viewport,
    colorScheme: shot.colorScheme ?? manifest.colorScheme ?? "light",
    deviceScaleFactor: manifest.deviceScaleFactor ?? 1,
    reducedMotion: "reduce",
    ...(manifest.storageState ? { storageState: manifest.storageState } : {}),
  });
  context.setDefaultTimeout(manifest.timeout ?? 15000);
  // Finish animations and transitions at their end state, so content that fades in is shown.
  const stable = { animations: "disabled", caret: "hide" };
  try {
    const page = await context.newPage();
    await page.goto(targetOf(manifest, shot), { waitUntil: "load" });
    if (shot.waitFor) await page.waitForSelector(shot.waitFor, { state: "visible" });
    await runActions(page, shot.actions);
    await page.evaluate(() => document.fonts?.ready);
    await hideElements(page, [...(manifest.hide ?? []), ...(shot.hide ?? [])], warn);

    const file = path.join(outDir, `${shot.id}.png`);
    if (!shot.selector) {
      await page.screenshot({ path: file, fullPage: shot.fullPage === true, ...stable });
      return file;
    }

    const all = page.locator(shot.selector);
    const element = all.first();
    await element.waitFor({ state: "visible" });
    const count = await all.count();
    if (count > 1) warn(`"${shot.selector}" matched ${count} elements; the first was captured`);
    await element.scrollIntoViewIfNeeded();
    const box = await element.boundingBox();
    if (!box) throw new Error(`"${shot.selector}" has no visible box`);
    const pad = shot.padding ?? 0;

    const fits = box.x - pad >= 0 && box.y - pad >= 0 && box.x + box.width + pad <= viewport.width && box.y + box.height + pad <= viewport.height;
    if (fits) {
      await page.screenshot({ path: file, clip: { x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad * 2 }, ...stable });
      return file;
    }

    // Larger than the viewport, or too close to its edge: clip from the whole page instead.
    const doc = await page.evaluate(() => ({
      scrollX: window.scrollX,
      scrollY: window.scrollY,
      width: Math.max(document.documentElement.scrollWidth, document.documentElement.clientWidth),
      height: Math.max(document.documentElement.scrollHeight, document.documentElement.clientHeight),
    }));
    const left = box.x + doc.scrollX;
    const top = box.y + doc.scrollY;
    const x0 = Math.max(0, left - pad);
    const y0 = Math.max(0, top - pad);
    const x1 = Math.min(doc.width, left + box.width + pad);
    const y1 = Math.min(doc.height, top + box.height + pad);
    if (x1 <= x0 || y1 <= y0) throw new Error(`"${shot.selector}" is outside the page`);
    if (pad > 0 && (x0 > left - pad || y0 > top - pad || x1 < left + box.width + pad || y1 < top + box.height + pad)) {
      warn("padding was cut at the edge of the page");
    }
    if (x1 < left + box.width || y1 < top + box.height) warn("the element runs past the edge of the page and was cut");
    await page.screenshot({ path: file, fullPage: true, clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, ...stable });
    return file;
  } finally {
    await context.close();
  }
}

const options = parseArgs(process.argv.slice(2));

let manifest;
try {
  manifest = JSON.parse(await readFile(path.resolve(options.manifestPath), "utf8"));
} catch (error) {
  fail(error.code === "ENOENT" ? `Cannot find the manifest: ${options.manifestPath}` : `Cannot read the manifest: ${error.message.split("\n")[0]}`);
}
const problems = validate(manifest);
if (problems.length > 0) fail(problems.map((problem) => `manifest: ${problem}`).join("\n"));

const shots = options.only ? manifest.shots.filter((shot) => shot.id === options.only) : manifest.shots;
if (shots.length === 0) fail(`No shot with id "${options.only}".`);

// Paths in the manifest are relative to the working directory, like the command itself.
const outDir = path.resolve(manifest.outDir ?? "screenshots");
const fromCwd = path.relative(process.cwd(), outDir);
if (!options.allowOutside && (fromCwd.startsWith("..") || path.isAbsolute(fromCwd))) {
  fail(`\`outDir\` (${outDir}) is outside the directory this was run from. Pass --allow-outside if that is intended.`);
}
await mkdir(outDir, { recursive: true });

const { chromium } = await loadPlaywright();
let browser;
try {
  // `channel` uses an installed browser ("chrome", "msedge"); SCREENSHOT_BROWSER_PATH names an executable.
  browser = await chromium.launch({
    ...(manifest.channel ? { channel: manifest.channel } : {}),
    ...(process.env.SCREENSHOT_BROWSER_PATH ? { executablePath: process.env.SCREENSHOT_BROWSER_PATH } : {}),
  });
} catch (error) {
  fail(`Cannot start the browser: ${error.message.split("\n")[0]}\nInstall Playwright's browsers for the installed version (\`npx playwright install chromium\`).`);
}
let failed = 0;
let warnings = 0;
try {
  for (const shot of shots) {
    const warn = (message) => {
      warnings += 1;
      console.error(`warn  ${shot.id}: ${message}`);
    };
    try {
      const file = await capture(browser, manifest, shot, outDir, warn);
      console.log(`ok    ${shot.id} -> ${path.relative(process.cwd(), file)}`);
    } catch (error) {
      failed += 1;
      console.error(`FAIL  ${shot.id}: ${error.message.split("\n")[0]}`);
    }
  }
} finally {
  await browser.close();
}

console.log(`${shots.length - failed} of ${shots.length} taken${failed ? `, ${failed} failed` : ""}${warnings ? `, ${warnings} warning${warnings === 1 ? "" : "s"}` : ""}`);
process.exit(failed ? 1 : 0);
