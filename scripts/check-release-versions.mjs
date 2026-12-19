#!/usr/bin/env node
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contract = JSON.parse(readFileSync(join(root, "docs", "contracts", "HUB_IDE_CONTRACT.json"), "utf8"));
const ideVersion = readFileSync(join(root, "IDE_VERSION"), "utf8").trim().split(/\r?\n/)[0].trim();
const pkg = JSON.parse(readFileSync(join(root, "extensions", "ai-hub", "package.json"), "utf8"));
const upstream = readFileSync(join(root, "UPSTREAM"), "utf8");
const platforms = JSON.parse(readFileSync(join(root, "build", "platforms.json"), "utf8"));

let failed = false;
function check(ok, msg) {
  if (!ok) {
    console.error(`FAIL: ${msg}`);
    failed = true;
  }
}

check(ideVersion === contract.ide.productVersion, `IDE_VERSION=${ideVersion} != contract ${contract.ide.productVersion}`);
check(ideVersion === contract.versions.ide, `IDE_VERSION=${ideVersion} != versions.ide ${contract.versions.ide}`);
check(pkg.version === contract.versions.extension, `extension ${pkg.version} != ${contract.versions.extension}`);
check(contract.versions.codeOssPin !== contract.versions.ide, "Code-OSS pin must not equal IDE product version");
check(upstream.includes(`UPSTREAM_TAG=${contract.versions.codeOssPin}`), "UPSTREAM tag mismatch");
check(Array.isArray(platforms.desktop_installers?.claimed) && platforms.desktop_installers.claimed.length === 0, "desktop_installers.claimed must stay empty until installer smoke");

const sibling = join(root, "..", "AI-HUB", "VERSION");
if (existsSync(sibling)) {
  const hub = readFileSync(sibling, "utf8").trim().split(/\r?\n/)[0].trim();
  check(hub === contract.versions.backend, `sibling VERSION=${hub} != ${contract.versions.backend}`);
}

if (failed) process.exit(1);
console.log(
  `OK: ide=${ideVersion} extension=${pkg.version} oss=${contract.versions.codeOssPin} claimed=[]`,
);
