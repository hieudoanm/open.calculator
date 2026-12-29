/**
 * E2E screenshot capture — renders the production Vite bundle (dist/) in
 * headless Chromium and saves one mobile PNG per tool into ../screenshots/.
 *
 * Usage: pnpm e2e:screenshots   (run `pnpm build` first if dist/ is stale)
 */

import { createServer } from 'node:http';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST_DIR = join(ROOT, 'dist');
const SHOTS_DIR = join(ROOT, 'screenshots');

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
};

async function resolveFile(urlPath) {
  let file = normalize(join(DIST_DIR, decodeURIComponent(urlPath)));
  if (file !== DIST_DIR && !file.startsWith(`${DIST_DIR}${sep}`)) return null;
  const fileStat = await stat(file).catch(() => null);
  if (fileStat?.isDirectory()) file = join(file, 'index.html');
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

async function capture(page, url, file, waitMs = 500) {
  const response = await page.goto(url, { waitUntil: 'networkidle' });
  if (response && !response.ok()) {
    throw new Error(`${url} → HTTP ${response.status()}`);
  }
  if (!response && !new URL(url).hash) {
    throw new Error(`${url} produced no navigation response`);
  }
  await page.waitForTimeout(waitMs);
  await page.screenshot({ path: join(SHOTS_DIR, file) });
  console.log(`saved screenshots/${file} (${url})`);
}

if (!(await stat(DIST_DIR).catch(() => null))?.isDirectory()) {
  throw new Error(
    `mobile production bundle not found at ${DIST_DIR}; run pnpm build first`
  );
}

await mkdir(SHOTS_DIR, { recursive: true });
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const tools = [
    ['calculator', 500],
    ['split-bill', 500],
    ['currency', 1600],
    ['tax', 500],
    ['inflation', 1200],
  ];

  for (const [index, [tool, waitMs]] of tools.entries()) {
    const file = `${String(index).padStart(2, '0')}-${tool}.png`;
    await capture(page, `${base}/#${tool}`, file, waitMs);
    if (tool === 'inflation') {
      await page.getByRole('tab', { name: 'Result' }).click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(SHOTS_DIR, file) });
      console.log(`saved screenshots/${file} (inflation result state)`);
    }
  }
  await context.close();
} finally {
  await browser.close();
  server.close();
}
