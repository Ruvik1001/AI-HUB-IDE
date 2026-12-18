#!/usr/bin/env node
/** Minimal CycloneDX-ish SBOM for the first-party extension package. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const extRoot = path.join(root, "extensions/ai-hub");
const pkg = JSON.parse(fs.readFileSync(path.join(extRoot, "package.json"), "utf8"));

function hashFile(p) {
  return crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
}

const files = [];
function walk(dir, rel = "") {
  for (const name of fs.readdirSync(dir)) {
    if (name === "node_modules" || name === "out") continue;
    const abs = path.join(dir, name);
    const r = path.join(rel, name);
    const st = fs.statSync(abs);
    if (st.isDirectory()) walk(abs, r);
    else files.push({ path: r.replace(/\\/g, "/"), sha256: hashFile(abs) });
  }
}
walk(extRoot);

const sbom = {
  bomFormat: "CycloneDX",
  specVersion: "1.5",
  version: 1,
  metadata: {
    timestamp: new Date().toISOString(),
    component: {
      type: "library",
      name: `${pkg.publisher}.${pkg.name}`,
      version: pkg.version,
      licenses: [{ license: { id: pkg.license || "MIT" } }],
    },
  },
  components: [
    {
      type: "library",
      name: `${pkg.publisher}.${pkg.name}`,
      version: pkg.version,
      licenses: [{ license: { id: pkg.license || "MIT" } }],
      properties: [{ name: "aihub:bundled", value: "true" }],
    },
  ],
  properties: [
    { name: "aihub:fileCount", value: String(files.length) },
    { name: "aihub:gallery", value: "open-vsx.org" },
  ],
};

const outDir = path.join(root, "build-metadata");
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, "extension-sbom.cdx.json");
fs.writeFileSync(out, JSON.stringify(sbom, null, 2) + "\n");
fs.writeFileSync(
  path.join(outDir, "extension-source-hashes.json"),
  JSON.stringify({ version: pkg.version, files }, null, 2) + "\n"
);
console.log("wrote", out);
