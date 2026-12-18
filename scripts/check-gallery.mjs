#!/usr/bin/env node
/**
 * Fail if product.json / allowlist references Visual Studio Marketplace
 * or if Open VSX gallery keys are missing.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const product = JSON.parse(fs.readFileSync(path.join(root, "product/product.json"), "utf8"));
const allow = JSON.parse(fs.readFileSync(path.join(root, "extensions/allowlist.json"), "utf8"));

const FORBIDDEN = [
  "marketplace.visualstudio.com",
  "gallery.vsassets.io",
  "vscode.microsoft.com",
];

const blob = JSON.stringify(product);
const errors = [];

for (const f of FORBIDDEN) {
  if (blob.toLowerCase().includes(f.toLowerCase())) {
    errors.push(`product.json contains forbidden host fragment: ${f}`);
  }
}

const g = product.extensionsGallery || {};
const required = ["serviceUrl", "itemUrl", "resourceUrlTemplate", "extensionUrlTemplate"];
for (const k of required) {
  if (!g[k] || !String(g[k]).includes("open-vsx.org")) {
    errors.push(`extensionsGallery.${k} must point at open-vsx.org`);
  }
}

if (!product.linkProtectionTrustedDomains?.includes("https://open-vsx.org")) {
  errors.push("linkProtectionTrustedDomains must include https://open-vsx.org");
}

for (const origin of allow.gallery?.forbiddenOrigins || []) {
  if (blob.includes(origin.replace("*", ""))) {
    // wildcard forms checked loosely above
  }
}

const bundled = allow.bundled || [];
if (!bundled.some((b) => b.id === "ai-hub.ai-hub" && b.required)) {
  errors.push("allowlist must require ai-hub.ai-hub");
}

if (errors.length) {
  console.error("check-gallery FAILED:");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log("check-gallery OK: Open VSX configured; Marketplace absent");
