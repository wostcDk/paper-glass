// Minimal static file server for local preview and visual QA.
// Usage: node tools/serve-preview.mjs [port] [root] [basePrefix]
// basePrefix lets the same server exercise a GitHub Pages project site
// (e.g. "/paper-glass/") by stripping the prefix before reading from dist.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const port = Number(process.argv[2] || 4173);
const root = resolve(process.argv[3] || "design-preview");
const rawBase = process.argv[4] || "/";
const basePrefix = rawBase === "/" ? "/" : `/${String(rawBase).replace(/^\/+|\/+$/g, "")}/`;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (basePrefix !== "/") {
      if (!pathname.startsWith(basePrefix)) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not under base path");
        return;
      }
      pathname = `/${pathname.slice(basePrefix.length)}`;
    }
    if (pathname.endsWith("/")) pathname += "index.html";
    const filePath = normalize(join(root, pathname));
    if (!filePath.startsWith(root)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    let info = await stat(filePath);
    if (info.isDirectory()) {
      pathname = join(pathname, "index.html");
      info = await stat(normalize(join(root, pathname)));
    }
    const data = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": types[extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
      "Content-Length": data.length
    });
    res.end(data);
  } catch (error) {
    res.writeHead(error?.code === "ENOENT" ? 404 : 500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(error?.code === "ENOENT" ? "Not found" : "Server error");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Preview: http://127.0.0.1:${port}/ -> ${root}`);
});
