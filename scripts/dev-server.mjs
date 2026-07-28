import { context } from 'esbuild';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const outputPath = resolve('api/index.js');
const publicRoot = resolve('public');
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error(`Invalid PORT: ${process.env.PORT}`);
}

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const buildContext = await context({
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
  bundle: true,
  entryPoints: ['src/server.tsx'],
  format: 'esm',
  jsx: 'automatic',
  jsxImportSource: 'hono/jsx',
  logLevel: 'info',
  minify: true,
  outfile: outputPath,
  platform: 'node',
  target: 'node22',
});

await buildContext.rebuild();
await buildContext.watch();

let currentHandler = null;
let currentHandlerVersion = -1;

async function loadHandler() {
  const output = await stat(outputPath);
  if (!currentHandler || output.mtimeMs !== currentHandlerVersion) {
    const serverModule = await import(`${pathToFileURL(outputPath).href}?version=${output.mtimeMs}`);
    currentHandler = serverModule.default;
    currentHandlerVersion = output.mtimeMs;
  }

  return currentHandler;
}

async function servePublicFile(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return false;

  const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  const assetPath = resolve(publicRoot, `.${pathname}`);
  if (!assetPath.startsWith(`${publicRoot}/`)) return false;

  try {
    const info = await stat(assetPath);
    if (!info.isFile()) return false;

    const body = await readFile(assetPath);
    response.statusCode = 200;
    response.setHeader('content-type', contentTypes[extname(assetPath)] ?? 'application/octet-stream');
    response.setHeader('content-length', body.length);
    response.end(request.method === 'HEAD' ? undefined : body);
    return true;
  } catch {
    return false;
  }
}

const server = createServer(async (request, response) => {
  try {
    if (await servePublicFile(request, response)) return;
    const handler = await loadHandler();
    request.localProtocol = 'http';
    await handler(request, response);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) response.statusCode = 500;
    response.end('Internal Server Error');
  }
});

server.listen(port, host, () => {
  console.log(`Formidable Products ready at http://localhost:${port}`);
});

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  await new Promise((resolveClose) => server.close(resolveClose));
  await buildContext.dispose();
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    void shutdown();
  });
}
