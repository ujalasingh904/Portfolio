import { cpSync, copyFileSync, readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";
function build() {
  cpSync("site", "dist", { recursive: true });
  const copy = (from, name) =>
    copyFileSync("node_modules/" + from, "dist/" + name);
  for (const file of ["three.module.min.js", "three.core.min.js"])
    copy("three/build/" + file, file);
  copy("three/examples/jsm/geometries/RoundedBoxGeometry.js", "rounded.js");
  copy("lucide/dist/umd/lucide.min.js", "lucide.js");
  copy("three/LICENSE", "three-license.txt");
  copy("lucide/LICENSE", "lucide-license.txt");
}
build();
if (process.argv.includes("--serve"))
  createServer((req, res) => {
    const name = req.url.split("?")[0].slice(1) || "index.html";
    if (name === "index.html") build();
    if (
      !/^[\w.-]+$/.test(name) ||
      name.startsWith(".") ||
      !existsSync("dist/" + name)
    ) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript",
        ".webp": "image/webp",
        ".woff": "font/woff",
        ".svg": "image/svg+xml",
        ".pdf": "application/pdf",
      }[extname(name)] || "application/octet-stream",
    );
    res.end(readFileSync("dist/" + name));
  }).listen(4173, "127.0.0.1");
