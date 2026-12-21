#!/usr/bin/env node
/**
 * Converts an Nx/Angular build in `dist/apps/<app>` into Vercel's Build Output API v3
 * format (`.vercel/output`), so every app in this monorepo can be deployed as its own
 * Vercel project from the repository root without per-app `vercel.json` files.
 *
 *  - SPA apps (admin-dashboard, member-portal, platform-admin): static files + SPA fallback.
 *  - SSR apps (public-site): static files + one Node.js serverless function for SSR.
 *
 * Environment variables (set them in the Vercel project settings):
 *  - API_PROXY_TARGET  Backend origin (defaults to https://getstarehebe.onrender.com; no trailing slash).
 *                      `/api/*` and `/auth/{member,admin,platform}/*` are proxied to it so
 *                      the browser talks to the backend same-origin (cookies + no CORS).
 *
 * Usage: node tools/vercel/build-output.mjs <app-name>
 */
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = process.argv[2];
if (!app) {
  console.error('Usage: node tools/vercel/build-output.mjs <app-name>');
  process.exit(1);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = join(root, 'dist/apps', app);
const browserDir = join(distDir, 'browser');
const serverDir = join(distDir, 'server');
const outDir = join(root, '.vercel/output');

if (!existsSync(browserDir)) {
  console.error(`Build output not found at ${browserDir}. Run "pnpm nx build ${app}" first.`);
  process.exit(1);
}

const DEFAULT_API_PROXY_TARGET = 'https://getstarehebe.onrender.com';
const isSsr = existsSync(join(serverDir, 'server.mjs'));
const apiTarget = (process.env.API_PROXY_TARGET || DEFAULT_API_PROXY_TARGET)
  .trim()
  .replace(/\/+$/, '');

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// 1. Static assets
const skipSourceMaps = (src) => !src.endsWith('.map');
cpSync(browserDir, join(outDir, 'static'), { recursive: true, filter: skipSourceMaps });

// 2. SSR function (Angular's server bundle is self-contained, no node_modules needed)
if (isSsr) {
  const funcDir = join(outDir, 'functions/ssr.func');
  cpSync(serverDir, join(funcDir, 'server'), { recursive: true, filter: skipSourceMaps });
  writeFileSync(
    join(funcDir, 'index.mjs'),
    "import { reqHandler } from './server/server.mjs';\nexport default reqHandler;\n",
  );
  const nodeMajor = process.versions.node.split('.')[0];
  writeFileSync(
    join(funcDir, '.vc-config.json'),
    JSON.stringify(
      {
        runtime: `nodejs${nodeMajor}.x`,
        handler: 'index.mjs',
        launcherType: 'Nodejs',
        shouldAddHelpers: false,
        supportsResponseStreaming: true,
      },
      null,
      2,
    ),
  );
}

// 3. Routing
const routes = [
  // Hashed bundles never change -> cache forever.
  {
    src: '^/(.*)-[A-Z0-9]{8}\\.(js|mjs|css)$',
    headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
    continue: true,
  },
  // Angular service worker files must always be revalidated.
  {
    src: '^/(ngsw-worker\\.js|ngsw\\.json|safety-worker\\.js|worker-basic\\.min\\.js)$',
    headers: { 'Cache-Control': 'no-cache' },
    continue: true,
  },
];

if (apiTarget) {
  routes.push(
    { src: '^/api/(.*)$', dest: `${apiTarget}/api/$1` },
    { src: '^/auth/(member|admin|platform)/(.*)$', dest: `${apiTarget}/auth/$1/$2` },
  );
} else {
  console.warn(
    '[vercel] API_PROXY_TARGET is not set: /api and /auth/* requests will NOT reach your backend.',
  );
}

routes.push({ handle: 'filesystem' });

if (isSsr) {
  routes.push({ src: '^/(.*)$', dest: '/ssr' });
} else {
  // SPA fallback for client-side routes (paths without a file extension).
  routes.push({ src: '^/(?!.*\\.[a-zA-Z0-9]+$).*$', dest: '/index.html' });
}

writeFileSync(join(outDir, 'config.json'), JSON.stringify({ version: 3, routes }, null, 2));

console.log(
  `[vercel] ${app}: wrote .vercel/output (${isSsr ? 'SSR' : 'SPA'}` +
    `${apiTarget ? `, API -> ${apiTarget}` : ''})`,
);
