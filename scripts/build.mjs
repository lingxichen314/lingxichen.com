import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = path.join(root, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(path.join(root, "index.html"), path.join(dist, "index.html"));
await cp(path.join(root, "favicon.ico"), path.join(dist, "favicon.ico"));
await cp(path.join(root, "assets"), path.join(dist, "assets"), {
  recursive: true,
  filter: (source) => !path.basename(source).startsWith("."),
});
await cp(path.join(root, "blog"), path.join(dist, "blog"), {
  recursive: true,
  filter: (source) => !path.basename(source).startsWith("."),
});
await writeFile(path.join(dist, "robots.txt"), "User-agent: *\nAllow: /\n", "utf8");
