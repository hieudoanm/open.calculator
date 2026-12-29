/**
 * E2E screenshot capture — renders the static export (out/) in headless
 * Chromium and saves desktop/mobile PNGs into ../screenshots/.
 *
 * The production build lives under the `/open.calculator` basePath, so this script
 * serves `out/` with that prefix stripped — same URLs GitHub Pages uses.
 *
 * Usage: pnpm e2e:screenshots   (run `pnpm build` first if out/ is stale)
 */

import { createServer } from 'node:http';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT_DIR = join(ROOT, 'out');
const SHOTS_DIR = join(ROOT, 'screenshots');
const BASE_PATH = '/open.calculator';
const LIGHT_THEME = 'openmath-light';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

async function resolveFile(urlPath) {
  let pathname = decodeURIComponent(urlPath);
  if (pathname.startsWith(BASE_PATH)) {
    pathname = pathname.slice(BASE_PATH.length) || '/';
  }
  let file = normalize(join(OUT_DIR, pathname));
  if (file !== OUT_DIR && !file.startsWith(`${OUT_DIR}${sep}`)) return null;
  const fileStat = await stat(file).catch(() => null);
  if (fileStat?.isDirectory()) {
    file = join(file, 'index.html');
  } else if (!fileStat && !extname(file)) {
    file = `${file}.html`;
  }
  return (await stat(file).catch(() => null))?.isFile() ? file : null;
}

function serve() {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      const file = await resolveFile(
        new URL(req.url ?? '/', 'http://localhost').pathname
      );
      if (!file) {
        res.writeHead(404).end('not found');
        return;
      }
      res.writeHead(200, {
        'content-type': MIME[extname(file)] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      });
      res.end(await readFile(file));
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function capture(page, url, file) {
  const response = await page.goto(url, { waitUntil: 'networkidle' });
  if (!response || !response.ok()) {
    throw new Error(`${url} → HTTP ${response?.status()}`);
  }
  await page.evaluate((theme) => {
    localStorage.setItem('openmath-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, LIGHT_THEME);
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(SHOTS_DIR, file) });
  console.log(`saved screenshots/${file} (${url})`);
}

if (!(await stat(OUT_DIR).catch(() => null))?.isDirectory()) {
  throw new Error(
    `landing static export not found at ${OUT_DIR}; run pnpm build first`
  );
}

await mkdir(SHOTS_DIR, { recursive: true });
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}${BASE_PATH}`;
const browser = await chromium.launch();

try {
  const desktop = await browser.newPage({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 2,
  });
  await capture(desktop, `${base}/`, '00-home-desktop.png');
  await desktop.close();

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobile = await mobileContext.newPage();
  await capture(mobile, `${base}/`, '01-home-mobile.png');
  await mobileContext.close();
} finally {
  await browser.close();
  server.close();
}
