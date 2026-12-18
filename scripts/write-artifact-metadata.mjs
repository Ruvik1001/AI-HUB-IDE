#!/usr/bin/env node
/**
 * Write per-artifact metadata: upstream SHA, downstream commit, extension version,
 * build environment, lock refs, checksums.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function parseUpstream() {
  const text = readFileSync(join(root, "UPSTREAM"), "utf8");
  const get = (k) => {
    const m = text.match(new RegExp(`^${k}=(.+)$`, "m"));
    return m ? m[1].trim() : null;
  };
  const nodeLine = get("NODE_VERSION") || "";
  const nodeMatch = nodeLine.match(/(\d+\.\d+\.\d+)/);
  const electronLine = get("ELECTRON") || "";
  const electronMatch = electronLine.match(/(\d+\.\d+\.\d+)/);
  return {
    repo: get("UPSTREAM_REPO"),
    tag: get("UPSTREAM_TAG"),
    sha: get("UPSTREAM_SHA"),
    node: nodeMatch ? nodeMatch[1] : "24.22.3",
    electron: electronMatch ? electronMatch[1] : "43.8.13",
  };
}

function git(cmd) {
  try {
    return execSync(cmd, { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return null;
  }
}

function sha256File(p) {
  return createHash("sha256").update(readFileSync(p)).digest("hex");
}

function walkFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walkFiles(p, acc);
    else acc.push(p);
  }
  return acc;
}

const platform = process.env.AIHUB_PLATFORM || `${process.platform}-${process.arch}`;
const channel = process.env.AIHUB_CHANNEL || "preview";
const unsigned = process.env.AIHUB_UNSIGNED !== "0";
const artifactKind = process.env.AIHUB_ARTIFACT_KIND || "overlay-package";
const outDir = join(root, "dist-artifacts", platform);
mkdirSync(outDir, { recursive: true });

const upstream = parseUpstream();
const extPkg = JSON.parse(readFileSync(join(root, "extensions/ai-hub/package.json"), "utf8"));
const downstreamCommit = git("git rev-parse HEAD") || process.env.GITHUB_SHA || "unknown";
const platforms = JSON.parse(readFileSync(join(root, "build/platforms.json"), "utf8"));
const desktopClaimed = (platforms.desktop_installers?.claimed || []).some((c) => c.id === platform || c === platform);
const legacyClaimed = Array.isArray(platforms.claimed) && platforms.claimed.some((c) => (c.id || c) === platform);
const overlayVerified = (platforms.overlay_packages?.ci_verified || []).some((c) => c.id === platform);
const claimed =
  artifactKind === "electron-installer"
    ? desktopClaimed
    : Boolean(legacyClaimed || overlayVerified);

const artifactFiles = [];
const staging = join(root, "dist-artifacts", "_staging");
if (existsSync(staging)) {
  for (const f of walkFiles(staging)) {
    const rel = relative(staging, f).replace(/\\/g, "/");
    const dest = join(outDir, rel);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, readFileSync(f));
    artifactFiles.push({ path: rel, sha256: sha256File(dest), bytes: statSync(dest).size });
  }
}

// Always include product.json + allowlist + extension package.json digests
const always = [
  "product/product.json",
  "extensions/allowlist.json",
  "extensions/ai-hub/package.json",
  "UPSTREAM",
  "ThirdPartyNotices.txt",
  "build/platforms.json",
];
const references = {};
for (const rel of always) {
  const p = join(root, rel);
  if (existsSync(p)) references[rel] = { sha256: sha256File(p), bytes: statSync(p).size };
}

const meta = {
  schemaVersion: 1,
  channel,
  unsigned,
  platform,
  claimed_platform: claimed,
  publishedAt: new Date().toISOString(),
  upstreamSha: upstream.sha,
  upstreamTag: upstream.tag,
  upstreamRepo: upstream.repo,
  downstreamCommit,
  extensionVersion: extPkg.version,
  extensionPublisher: extPkg.publisher,
  artifactKind,
  disclaimer:
    artifactKind === "overlay-package"
      ? "Overlay package is NOT a desktop IDE installer."
      : artifactKind === "electron-installer" && !claimed
        ? "Electron installer preview — not claimed until clean VM smoke PASS."
        : null,
  buildEnvironment: {
    runner_os: process.env.RUNNER_OS || process.platform,
    runner_arch: process.env.RUNNER_ARCH || process.arch,
    node: process.version,
    required_node: upstream.node,
    electron_pin: upstream.electron,
    package_manager: "pnpm@12.26.0 (Code-OSS tree)",
    ci: Boolean(process.env.CI),
    github_run_id: process.env.GITHUB_RUN_ID || null,
    github_run_attempt: process.env.GITHUB_RUN_ATTEMPT || null,
  },
  dependencyLockRef: {
    extension_package_lock: "extensions/ai-hub/package-lock.json",
    extension_package_lock_sha256: existsSync(join(root, "extensions/ai-hub/package-lock.json"))
      ? sha256File(join(root, "extensions/ai-hub/package-lock.json"))
      : null,
    upstream_pnpm_lock: ".cache/vscode/pnpm-lock.yaml (fetched at build; not vendored)",
  },
  references,
  artifacts: artifactFiles,
  notices: ["ThirdPartyNotices.txt", "licenses/inventory.json"],
  sbom: ["build-metadata/extension-sbom.cdx.json"],
  signing: unsigned
    ? { status: "unsigned-preview", note: "Not eligible for stable channel" }
    : { status: "pending-manifest-signature" },
};

const metaPath = join(outDir, "artifact-metadata.json");
writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");
writeFileSync(join(outDir, "artifact-metadata.sha256"), sha256File(metaPath) + "\n");

console.log(JSON.stringify({ wrote: metaPath, platform, claimed, unsigned, artifacts: artifactFiles.length }, null, 2));
