#!/usr/bin/env node
/**
 * Validate HUB_IDE_CONTRACT.json against extension package.json + UPSTREAM.
 * When sibling AI-HUB is present, require byte-equivalent SoT (ignore $schema_comment).
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contractPath = join(root, "docs", "contracts", "HUB_IDE_CONTRACT.json");
const pkgPath = join(root, "extensions", "ai-hub", "package.json");
const upstreamPath = join(root, "UPSTREAM");
const sibling = join(root, "..", "AI-HUB", "docs", "contracts", "HUB_IDE_CONTRACT.json");

function load(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

function stripComment(c) {
  const o = { ...c };
  delete o.$schema_comment;
  return o;
}

const contract = load(contractPath);
const pkg = load(pkgPath);
const upstream = readFileSync(upstreamPath, "utf8");

let failed = false;
if (pkg.version !== contract.ide.extensionVersion) {
  console.error(
    `FAIL: package.json version=${pkg.version} != contract ${contract.ide.extensionVersion}`
  );
  failed = true;
}
if (contract.ide.productVersion && contract.versions?.ide && contract.ide.productVersion !== contract.versions.ide) {
  console.error("FAIL: ide.productVersion diverges from versions.ide");
  failed = true;
}
if (contract.versions?.codeOssPin && contract.versions.codeOssPin === contract.versions.ide) {
  console.error("FAIL: Code-OSS pin must not be the IDE product version");
  failed = true;
}
const tag = contract.ide.recommendedHost.upstreamTag;
if (!upstream.includes(`UPSTREAM_TAG=${tag}`)) {
  console.error(`FAIL: UPSTREAM missing tag ${tag}`);
  failed = true;
}
if (existsSync(sibling)) {
  const other = stripComment(load(sibling));
  const self = stripComment(contract);
  if (JSON.stringify(self) !== JSON.stringify(other)) {
    console.error("FAIL: AI-HUB and AI-HUB-IDE HUB_IDE_CONTRACT.json diverge");
    failed = true;
  } else {
    console.log("OK: sibling Hub contract matches");
  }
}

if (failed) process.exit(1);
console.log(
  `OK: extension=${pkg.version} host=${tag} hub=${contract.hub.currentProductVersion}`
);
