#!/usr/bin/env node
/** Write UPSTREAM pin file from env (used by sync workflow). */
import { writeFileSync } from "node:fs";

const tag = process.env.UPSTREAM_TAG;
const sha = process.env.UPSTREAM_SHA;
const node = process.env.NODE_VER || "22.20.0";
const electron = process.env.ELECTRON || "";
const date = process.env.UPSTREAM_COMMIT_DATE || new Date().toISOString();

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
PACKAGE_MANAGER=npm (gulp scripts; see upstream package.json)
ELECTRON=${electron} (from upstream package.json devDependencies)

# Verified on capture date (UTC): ${date}
# Source: sync workflow / docs/upstream-sync.md
`;

writeFileSync("UPSTREAM", body);
console.log("wrote UPSTREAM", tag, sha);
