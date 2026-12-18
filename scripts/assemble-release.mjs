#!/usr/bin/env node
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const channel = process.env.CHANNEL || "preview";
const version = process.env.VERSION || "0.0.0";
const hasKey = Boolean(process.env.UPDATE_SIGNING_KEY_PEM);
const unsigned = channel === "stable" ? false : !hasKey;

const metaPath = "dist-artifacts/linux-x64/artifact-metadata.json";
if (!existsSync(metaPath)) {
  console.error("missing", metaPath);
  process.exit(1);
}
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
mkdirSync("dist-artifacts/release", { recursive: true });
cpSync("dist-artifacts/linux-x64", "dist-artifacts/release", { recursive: true });
for (const f of ["ThirdPartyNotices.txt", "licenses/inventory.json", "build-metadata/extension-sbom.cdx.json"]) {
  if (existsSync(f)) cpSync(f, join("dist-artifacts/release", f.split("/").pop()));
}

const artifactSha256 =
  meta.references?.["product/product.json"]?.sha256 ||
  meta.artifacts?.[0]?.sha256 ||
  "0".repeat(64);

const release = {
  schemaVersion: 1,
  channel,
  releaseId: `ide-${version}-${String(meta.downstreamCommit).slice(0, 12)}`,
  version,
  publishedAt: new Date().toISOString(),
  upstreamSha: meta.upstreamSha,
  downstreamCommit: meta.downstreamCommit,
  extensionVersion: meta.extensionVersion,
  platform: "linux-x64",
  artifactKind: meta.artifactKind,
  artifactUrl: null,
  artifactSha256,
  unsigned: channel === "stable" ? false : unsigned,
  buildEnvironment: meta.buildEnvironment,
  dependencyLockRef: meta.dependencyLockRef,
};

writeFileSync("dist-artifacts/release/release.json", JSON.stringify(release, null, 2) + "\n");
writeFileSync(
  "dist-artifacts/release/RELEASE_NOTES.md",
  `# AI-HUB IDE ${version} (${channel})\n\n` +
    `- upstream: ${meta.upstreamTag} / ${meta.upstreamSha}\n` +
    `- downstream: ${meta.downstreamCommit}\n` +
    `- extension: ${meta.extensionVersion}\n` +
    `- unsigned: ${release.unsigned}\n` +
    `- claimed platform: linux-x64 overlay-package\n\n` +
    (release.unsigned
      ? "**Unsigned preview** — not for stable enterprise pin. See docs/release.md.\n"
      : "Ready for manifest signing when key present.\n")
);
console.log("assembled", release.releaseId, "unsigned=", release.unsigned);
