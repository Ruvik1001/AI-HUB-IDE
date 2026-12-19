#!/usr/bin/env node
/**
 * Remove the Copilot chat extension and installer leftovers.
 *
 * Code-OSS 1.151.0 still compiles and boots workbench modules under
 * src/vs/platform/agentHost/node/copilot and @microsoft/copilot-sdk.
 * Deleting those paths breaks compile; they are not the user-facing Copilot UI.
 */
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const payloadRoot = resolve(process.argv[2] || "");
if (!payloadRoot) {
  console.error("usage: strip-copilot-payload.mjs <payload-root>");
  process.exit(1);
}

const isSourceCache =
  existsSync(join(payloadRoot, "src", "vs")) && existsSync(join(payloadRoot, "package.json"));

const relativeCandidates = [
  ["resources", "app", "extensions", "copilot"],
  ["extensions", "copilot"],
  ["resources", "app", "node_modules", "@github", "copilot"],
  ["bin", "copilot-shim"],
  ["resources", "app", "bin", "copilot-shim"],
  ["tools", "copilot.iss"],
];

if (!isSourceCache) {
  relativeCandidates.push(["resources", "app", "node_modules", "@microsoft", "copilot-sdk"]);
}

let removed = 0;
for (const parts of relativeCandidates) {
  const dir = resolve(payloadRoot, ...parts);
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`stripped Copilot path → ${dir}`);
    removed += 1;
  }
}

function walkRemoveNamed(root, names, depth = 0) {
  if (depth > 6 || !existsSync(root)) return;
  let entries = [];
  try {
    entries = readdirSync(root);
  } catch {
    return;
  }
  for (const name of entries) {
    const lower = name.toLowerCase();
    const full = join(root, name);
    const isCopilotExtensionDir = lower === "copilot" && /(?:^|[\\/])extensions[\\/]copilot$/i.test(full);
    if (isCopilotExtensionDir || names.has(lower) || lower === "copilot.iss") {
      rmSync(full, { recursive: true, force: true });
      console.log(`stripped Copilot path → ${full}`);
      removed += 1;
      continue;
    }
    try {
      if (statSync(full).isDirectory() && !name.startsWith(".") && name !== "node_modules") {
        walkRemoveNamed(full, names, depth + 1);
      }
    } catch {
      /* ignore */
    }
  }
}

// Never walk-delete directories named "copilot": that removes compile/runtime
// agentHost modules. Only extension/shim/iss leftovers are named-stripped.
walkRemoveNamed(payloadRoot, new Set(["copilot-shim"]));

const leftover = [
  resolve(payloadRoot, "resources", "app", "extensions", "copilot"),
  resolve(payloadRoot, "extensions", "copilot"),
].filter((dir) => existsSync(dir));
if (leftover.length) {
  console.error("strip-copilot-payload: Copilot extension still present");
  process.exit(1);
}

if (isSourceCache) {
  console.log("strip-copilot-payload: kept compile-required agentHost/copilot modules in source cache");
}

if (removed === 0) {
  console.log("strip-copilot-payload: Copilot paths were already absent");
}
