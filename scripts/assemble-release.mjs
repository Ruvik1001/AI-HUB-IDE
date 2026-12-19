#!/usr/bin/env node
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const channel = process.env.CHANNEL || "preview";
const version = process.env.VERSION || readFileSync("IDE_VERSION", "utf8").trim().split(/\r?\n/)[0].trim();
const hasKey = Boolean(process.env.UPDATE_SIGNING_KEY_PEM);
const unsigned = channel === "stable" ? false : !hasKey;

if (channel === "stable" && !hasKey) {
  console.error("stable channel requires UPDATE_SIGNING_KEY_PEM — refusing assemble");
  process.exit(1);
}

const metaPath = existsSync("dist-artifacts/linux-x64/artifact-metadata.json")
  ? "dist-artifacts/linux-x64/artifact-metadata.json"
  : existsSync("dist-artifacts/windows-x64/artifact-metadata.json")
    ? "dist-artifacts/windows-x64/artifact-metadata.json"
    : null;
if (!metaPath) {
  console.error("missing dist-artifacts/*/artifact-metadata.json");
  process.exit(1);
}
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
mkdirSync("dist-artifacts/release", { recursive: true });
const srcDir = metaPath.includes("windows") ? "dist-artifacts/windows-x64" : "dist-artifacts/linux-x64";
cpSync(srcDir, "dist-artifacts/release", { recursive: true });
for (const f of ["ThirdPartyNotices.txt", "licenses/inventory.json", "build-metadata/extension-sbom.cdx.json"]) {
  if (existsSync(f)) cpSync(f, join("dist-artifacts/release", f.split("/").pop()));
}

const artifactSha256 =
  meta.references?.["product/product.json"]?.sha256 ||
  meta.artifacts?.[0]?.sha256 ||
  "0".repeat(64);

let sbomDigest = null;
const sbomPath = "build-metadata/extension-sbom.cdx.json";
if (existsSync(sbomPath)) {
  sbomDigest = createHash("sha256").update(readFileSync(sbomPath)).digest("hex");
}

const upstream = readFileSync("UPSTREAM", "utf8");
const get = (k) => {
  const m = upstream.match(new RegExp(`^${k}=(.+)$`, "m"));
  return m ? m[1].trim() : null;
};

const release = {
  schemaVersion: 2,
  channel,
  releaseId: `ide-${version}-${String(meta.downstreamCommit).slice(0, 12)}`,
  version,
  publishedAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString(),
  keyId: "aihub-ide-update-1",
  upstreamTag: meta.upstreamTag || get("UPSTREAM_TAG"),
  upstreamSha: meta.upstreamSha,
  downstreamCommit: meta.downstreamCommit,
  extensionVersion: meta.extensionVersion,
  platform: meta.platform || "linux-x64",
  architecture: String(meta.platform || "").includes("arm") ? "arm64" : "x64",
  artifactKind: meta.artifactKind,
  artifactUrl: null,
  artifactSha256,
  hubApiCompat: {
    min: "0.2.0",
    max: "0.3.99",
  },
  electron: meta.buildEnvironment?.electron_pin || get("ELECTRON")?.match(/(\d+\.\d+\.\d+)/)?.[1] || null,
  node: meta.buildEnvironment?.required_node || "24.22.3",
  sbomDigest,
  provenance: process.env.GITHUB_RUN_ID
    ? { githubRunId: process.env.GITHUB_RUN_ID, githubSha: process.env.GITHUB_SHA || null }
    : null,
  unsigned: channel === "stable" ? false : unsigned,
  buildEnvironment: meta.buildEnvironment,
  dependencyLockRef: meta.dependencyLockRef,
};

writeFileSync("dist-artifacts/release/release.json", JSON.stringify(release, null, 2) + "\n");
writeFileSync(
  "dist-artifacts/release/RELEASE_NOTES.md",
  `# AI-HUB IDE ${version} (${channel})\n\n` +
    `- upstream: ${release.upstreamTag} / ${meta.upstreamSha}\n` +
    `- downstream: ${meta.downstreamCommit}\n` +
    `- extension: ${meta.extensionVersion}\n` +
    `- keyId: ${release.keyId}\n` +
    `- unsigned: ${release.unsigned}\n` +
    `- artifact kind: ${meta.artifactKind} (overlay ≠ desktop IDE installer)\n` +
    `- hubApiCompat: ${JSON.stringify(release.hubApiCompat)}\n` +
    `- claimed desktop installer: see build/platforms.json desktop_installers.claimed\n\n` +
    (release.unsigned
      ? "**Unsigned preview** — not for stable enterprise pin. See docs/update-trust.md.\n"
      : "Ready for manifest signing when key present.\n") +
    `\nDo not market overlay-package artifacts as a full IDE install.\n` +
    `\nTLS alone does not replace Ed25519 artifact signature verification.\n`
);
console.log("assembled", release.releaseId, "unsigned=", release.unsigned);
