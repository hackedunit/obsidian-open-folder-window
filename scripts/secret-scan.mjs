import { spawnSync } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";

const VERSION = "8.24.3";
const ARCHIVE = `gitleaks_${VERSION}_linux_x64.tar.gz`;
const URL = `https://github.com/gitleaks/gitleaks/releases/download/v${VERSION}/${ARCHIVE}`;

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

async function ensureGitleaks() {
  const local = join(tmpdir(), "gitleaks-bin", "gitleaks");
  if (existsSync(local)) return local;
  const which = spawnSync("gitleaks", ["version"], { encoding: "utf8" });
  if (which.status === 0) return "gitleaks";

  const dir = join(tmpdir(), "gitleaks-bin");
  mkdirSync(dir, { recursive: true });
  const archivePath = join(dir, ARCHIVE);
  const response = await fetch(URL);
  if (!response.ok || !response.body) {
    throw new Error(`Could not download gitleaks: ${response.status}`);
  }
  await pipeline(response.body, createWriteStream(archivePath));
  run("tar", ["-xzf", archivePath, "-C", dir, "gitleaks"]);
  return local;
}

function requireGit() {
  const git = spawnSync("git", ["--version"], { encoding: "utf8" });
  if (git.status !== 0) {
    console.error("git is required to scan history.");
    process.exit(1);
  }
}

const gitleaks = await ensureGitleaks();
requireGit();

console.log("Scanning the working tree.");
run(gitleaks, ["detect", "--no-git", "--source", ".", "--redact", "--verbose"]);

console.log("Scanning git history.");
const before = process.env.BEFORE ?? "";
const after = process.env.AFTER ?? "";
const args = ["detect", "--source", ".", "--redact", "--verbose"];
if (before && after && before !== "0000000000000000000000000000000000000000") {
  const probe = spawnSync("git", ["cat-file", "-e", `${before}^{commit}`], {
    stdio: "ignore",
  });
  if (probe.status === 0) {
    args.push("--log-opts", `${before}..${after}`);
  }
}
run(gitleaks, args);
