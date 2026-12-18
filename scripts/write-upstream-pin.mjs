#!/usr/bin/env node
/** Write UPSTREAM pin file from env (used by sync workflow). */
import { writeFileSync } from "node:fs";

const tag = process.env.UPSTREAM_TAG;
const sha = process.env.UPSTREAM_SHA;
const node = process.env.NODE_VER || "24.22.3";
const electron = process.env.ELECTRON || "";
const pkgManager = process.env.PACKAGE_MANAGER || "pnpm (see upstream package.json packageManager)";
const distro = process.env.DISTRO_COMMIT || "";
const date = process.env.UPSTREAM_COMMIT_DATE || new Date().toISOString();
const verified = process.env.UPSTREAM_COMMIT_VERIFIED || "";
const verifiedReason = process.env.UPSTREAM_COMMIT_VERIFICATION_REASON || "";

if (!tag || !sha) {
  console.error("UPSTREAM_TAG and UPSTREAM_SHA required");
  process.exit(1);
}

const body = `# Pinned Code - OSS upstream (do not edit casually — bump via sync process)

UPSTREAM_REPO=https://github.com/microsoft/vscode.git
UPSTREAM_TAG=${tag}
UPSTREAM_SHA=${sha}
UPSTREAM_COMMIT_DATE=${date}
UPSTREAM_LICENSE=MIT
NODE_VERSION=.nvmrc → ${node}
PACKAGE_MANAGER=${pkgManager}
ELECTRON=${electron} (from upstream package.json target or electron dep)
${distro ? `DISTRO_COMMIT=${distro}\n` : ""}${verified ? `UPSTREAM_COMMIT_VERIFIED=${verified}\n` : ""}${verifiedReason ? `UPSTREAM_COMMIT_VERIFICATION_REASON=${verifiedReason}\n` : ""}
# Verified on capture date (UTC): ${new Date().toISOString()}
# Source: sync workflow / docs/upstream-sync.md
# Plan: docs/UPSTREAM_UPGRADE_PLAN.md
`;

writeFileSync("UPSTREAM", body);
console.log("wrote UPSTREAM", tag, sha);
