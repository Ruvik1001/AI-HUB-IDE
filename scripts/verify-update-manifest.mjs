#!/usr/bin/env node
/**
 * Verify a release object or channel file entry against the public key.
 * Usage:
 *   node scripts/verify-update-manifest.mjs --file path/to/release.json
 *   node scripts/verify-update-manifest.mjs --channel preview --fixture
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateUpdate, verifyReleaseSignature } from "./lib/update-manifest.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const pub = readFileSync(join(root, "channels/update-public-key.pem"), "utf8");

const args = process.argv.slice(2);
const fileIdx = args.indexOf("--file");
if (fileIdx >= 0) {
  const release = JSON.parse(readFileSync(args[fileIdx + 1], "utf8"));
  const channel = release.channel || "preview";
  const result = evaluateUpdate({
    clientChannel: channel,
    clientVersion: "0.0.0",
    release,
    publicKeyPem: pub,
    adminOverride: args.includes("--admin-override"),
  });
  if (!result.ok) {
    console.error(result.actionable);
    process.exit(1);
  }
  console.log("verify-update-manifest OK");
  process.exit(0);
}

// Self-check: signature round-trip with local key if present (CI uses unit tests)
const sigOnly = verifyReleaseSignature(
  {
    schemaVersion: 1,
    channel: "preview",
    releaseId: "none",
    version: "0.0.0",
    publishedAt: "1970-01-01T00:00:00Z",
    upstreamSha: "0".repeat(40),
    downstreamCommit: "0".repeat(40),
    extensionVersion: "0.0.0",
    platform: "linux-x64",
    artifactKind: "overlay-package",
    artifactSha256: "0".repeat(64),
    unsigned: false,
    signature: "AAAA",
  },
  pub
);
if (sigOnly.ok) {
  console.error("expected bad signature to fail");
  process.exit(1);
}
console.log("verify-update-manifest self-check OK (tampered sig rejected)");
