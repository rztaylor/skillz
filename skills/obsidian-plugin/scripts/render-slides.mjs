#!/usr/bin/env node
// Render the feature slides for a plugin's carousel in the Obsidian community directory.
// Each slide in docs/media/listing/slides.html (adapt assets/slides-template.html from the obsidian-plugin skill) is drawn by a headless Chromium at 1200 by 800 and
// saved as docs/media/listing/slide-N.png. The slides use the captures in docs/media/listing/captures/.
//
// Usage: node scripts/render-slides.mjs   (SLIDES=N for a deck other than five)
// Needs a Chromium-based browser. Set CHROME to its executable, or install Google Chrome, Chromium,
// Brave or Playwright's headless shell (npx playwright install chromium-headless-shell).
// Fonts are the system's, so render on the same OS each time.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "docs", "media", "listing");
const page = pathToFileURL(join(dir, "slides.html")).href;
const SLIDES = Number(process.env.SLIDES ?? 5);
const WIDTH = 1200;
const HEIGHT = 800;
const MAX_BYTES = 5 * 1024 * 1024; // the directory's limit per image

function findBrowser() {
  if (process.env.CHROME) return process.env.CHROME;
  const apps = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  const playwright = join(homedir(), "Library", "Caches", "ms-playwright");
  if (existsSync(playwright)) {
    const shells = readdirSync(playwright).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse();
    for (const d of shells) {
      for (const arch of ["mac-arm64", "mac-x64"]) {
        apps.push(join(playwright, d, `chrome-headless-shell-${arch}`, "chrome-headless-shell"));
      }
    }
  }
  const found = apps.find((p) => existsSync(p));
  if (!found) throw new Error("No Chromium-based browser found. Set CHROME to one.");
  return found;
}

/** Width and height from a PNG's header. */
function pngSize(file) {
  const b = readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

const browser = findBrowser();
for (let n = 1; n <= SLIDES; n++) {
  const out = join(dir, `slide-${n}.png`);
  execFileSync(browser, [
    "--headless",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--allow-file-access-from-files",
    `--window-size=${WIDTH},${HEIGHT}`,
    "--virtual-time-budget=3000",
    `--screenshot=${out}`,
    `${page}?slide=${n}`,
  ], { stdio: "ignore" });
  const [w, h] = pngSize(out);
  const bytes = statSync(out).size;
  if (w !== WIDTH || h !== HEIGHT) throw new Error(`slide-${n}.png is ${w} by ${h}, not ${WIDTH} by ${HEIGHT}`);
  if (bytes > MAX_BYTES) throw new Error(`slide-${n}.png is ${bytes} bytes, over the directory's 5 MB limit`);
  console.log(`slide-${n}.png  ${w}x${h}  ${(bytes / 1024 / 1024).toFixed(2)} MB`);
}
console.log(`Rendered with ${browser}`);
