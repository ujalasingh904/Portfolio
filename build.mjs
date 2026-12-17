import {
  writeFileSync,
  cpSync,
  copyFileSync,
  readFileSync,
  existsSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";
function build() {
  cpSync("site", "dist", { recursive: true });
  const groups = JSON.parse(readFileSync("site/skills.json", "utf8"));
  const icons = {};
  for (const [, slug] of Object.values(groups).flat()) {
    if (slug.startsWith("~")) continue;
    const filename = "node_modules/simple-icons/icons/" + slug + ".svg";
    if (!existsSync(filename)) throw Error(filename);
    icons[slug] = readFileSync(filename, "utf8").replace(
      "<svg ",
      '<svg aria-hidden="true" fill="currentColor" ',
    );
  }
  writeFileSync(
    "dist/stack.js",
    "const groups=" +
      JSON.stringify(groups) +
      ",logos=" +
      JSON.stringify(icons),
  );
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
