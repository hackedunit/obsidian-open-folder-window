import { cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
const version = manifest.version;
const folderName = "open-folder-window";
const distDir = "dist";
const pluginDir = join(distDir, folderName);
const zipName = `${folderName}-${version}.zip`;

rmSync(distDir, { recursive: true, force: true });
mkdirSync(pluginDir, { recursive: true });

for (const file of ["main.js", "manifest.json", "styles.css"]) {
  cpSync(file, join(pluginDir, file));
}

const zip = spawnSync("zip", ["-r", zipName, folderName], {
  cwd: distDir,
  stdio: "inherit",
});

if (zip.status !== 0) {
  process.exit(zip.status ?? 1);
}

console.log(`Wrote ${join(distDir, zipName)}`);
