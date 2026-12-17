#!/usr/bin/env node
/**
 * Serves the demo application for the framework presentation.
 *
 *   npm run demo:serve
 *   npm run demo:serve -- --port=8089
 *
 * A plain static server with no dependencies, so the demo runs on any machine
 * without installing anything. The demo suite (`tests/web/demo`) targets this
 * URL and falls back to the file on disk if the server is not running.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const args = process.argv.slice(2);
const portArg = args.find((argument) => argument.startsWith("--port="));
const port = Number(portArg?.split("=")[1] || process.env.DEMO_PORT || 8089);

const root = path.resolve(process.cwd(), "demo-site");

if (!fs.existsSync(root)) {
  console.error(`Demo site not found at ${root}`);
  process.exit(1);
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = http.createServer((request, response) => {
  const requested = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const relative = requested === "/" ? "index.html" : requested.replace(/^\/+/, "");
  const full = path.join(root, relative);

  // Keep every request inside the demo folder.
  if (!full.startsWith(root)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  fs.readFile(full, (error, content) => {
    if (error) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end(`Not found: ${relative}`);
      return;
    }
    response.writeHead(200, {
      "content-type": types[path.extname(full).toLowerCase()] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    response.end(content);
  });
});

server.listen(port, () => {
  console.log(`Demo app running at http://localhost:${port}`);
  console.log("Press Ctrl+C to stop.");
});
