#!/usr/bin/env node
/**
 * Merge AI-HUB branding onto the pinned Code-OSS product.json.
 * Replacing the upstream file drops packaging fields (quality/AppX, built-ins).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const overlayPath = join(ROOT, "product", "product.json");
const cacheDir = join(ROOT, ".cache", "vscode");
const cacheProduct = join(cacheDir, "product.json");

if (!existsSync(cacheDir)) {
  console.error("merge-product: missing .cache/vscode; run fetch-upstream first");
  process.exit(1);
}

let upstreamText;
try {
  upstreamText = execFileSync("git", ["-C", cacheDir, "show", "HEAD:product.json"], {
    encoding: "utf8",
  });
} catch {
  if (!existsSync(cacheProduct)) {
    console.error("merge-product: cannot read upstream product.json");
    process.exit(1);
  }
  upstreamText = readFileSync(cacheProduct, "utf8");
}

const upstream = JSON.parse(upstreamText);
const overlay = JSON.parse(readFileSync(overlayPath, "utf8"));
const merged = { ...upstream, ...overlay };

// Independent OSS distribution has no Microsoft quality channel.
// A truthy quality also enables Node compile-cache generation, which launches
// the packaged GUI and times out on the Windows installer runner.
delete merged.quality;

delete merged.defaultChatAgent;
delete merged.trustedExtensionAuthAccess;
delete merged.voiceWsUrl;

// CLI extension install iterates this list. Keep an array, but do not inherit
// Microsoft Copilot auto-update IDs from upstream.
merged.builtInExtensionsEnabledWithAutoUpdates = [];

merged.extensionsGallery = overlay.extensionsGallery;
merged.updateUrl = "";
merged.enableTelemetry = false;

// Overlay historically used an empty built-in list. Keep upstream OSS debug
// extensions unless the overlay supplies a non-empty replacement.
if (!Array.isArray(overlay.builtInExtensions) || overlay.builtInExtensions.length === 0) {
  merged.builtInExtensions = Array.isArray(upstream.builtInExtensions)
    ? upstream.builtInExtensions
    : [];
}

if (!Array.isArray(merged.builtInExtensions)) {
  console.error("merge-product: builtInExtensions missing after merge");
  process.exit(1);
}
if (!Array.isArray(merged.builtInExtensionsEnabledWithAutoUpdates)) {
  console.error("merge-product: builtInExtensionsEnabledWithAutoUpdates must be an array");
  process.exit(1);
}

const text = JSON.stringify(merged, null, 2) + "\n";
if (text.includes("marketplace.visualstudio.com") || text.includes("gallery.vsassets.io")) {
  console.error("merge-product: Marketplace URL leaked into merged product.json");
  process.exit(1);
}
if (!text.includes("AI-HUB IDE") || !text.includes("open-vsx.org")) {
  console.error("merge-product: branding or Open VSX gallery missing");
  process.exit(1);
}
if (/"quality"\s*:/.test(text)) {
  console.error("merge-product: merged product.json must omit quality");
  process.exit(1);
}

writeFileSync(cacheProduct, text);
console.log(
  `merged product.json → ${cacheProduct} (builtInExtensions=${merged.builtInExtensions.length}, quality=${merged.quality || "unset"})`
);
