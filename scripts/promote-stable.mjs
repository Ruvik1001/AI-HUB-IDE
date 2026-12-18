#!/usr/bin/env node
/**
 * Promote a signed release into channels/stable.json.
 * Refuses unsigned / bad signature / missing digest.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { assertStablePublishable } from "./lib/update-manifest.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const releasePath = process.argv[2] || join(root, "dist-artifacts/release/release.json");
const pub = readFileSync(join(root, "channels/update-public-key.pem"), "utf8");

if (!existsSync(releasePath)) {
  console.error("missing release file", releasePath);
  process.exit(1);
}

const release = JSON.parse(readFileSync(releasePath, "utf8"));
release.channel = "stable";

let claimed = [];
try {
  const platforms = JSON.parse(readFileSync(join(root, "build/platforms.json"), "utf8"));
  claimed = platforms.desktop_installers?.claimed || [];
} catch {
  /* ignore */
}

const gate = assertStablePublishable(release, {
  publicKeyPem: pub,
  requireClaimedDesktop: release.artifactKind === "electron-installer",
  claimedDesktopPlatforms: claimed,
});
if (!gate.ok) {
  console.error("stable promotion refused:", gate.errors.join("; "));
  process.exit(1);
}

const channelPath = join(root, "channels/stable.json");
const channel = JSON.parse(readFileSync(channelPath, "utf8"));
channel.releases = channel.releases || [];
channel.releases = [release, ...channel.releases.filter((r) => r.releaseId !== release.releaseId)].slice(
  0,
  50
);
writeFileSync(channelPath, JSON.stringify(channel, null, 2) + "\n");
console.log("promoted to stable:", release.releaseId, release.version);
