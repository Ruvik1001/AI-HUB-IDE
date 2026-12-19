#!/usr/bin/env node
/**
 * Remove Copilot runtime leftovers from a packaged Code-OSS payload or source cache.
 * Covers the chat extension folder, SDK/runtime dirs, copilot-shim, and installer ISS.
 */
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const payloadRoot = resolve(process.argv[2] || "");
if (!payloadRoot) {
  console.error("usage: strip-copilot-payload.mjs <payload-root>");
  process.exit(1);
}

const relativeCandidates = [
  ["resources", "app", "extensions", "copilot"],
  ["extensions", "copilot"],
  ["resources", "app", "node_modules", "@github", "copilot"],
  ["resources", "app", "node_modules", "@microsoft", "copilot-sdk"],
  ["resources", "app", "node_modules.asar.unpacked", "copilot"],
  ["bin", "copilot-shim"],
  ["resources", "app", "bin", "copilot-shim"],
  ["tools", "copilot.iss"],
];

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
    const full = join(root, name);
    if (names.has(name.toLowerCase()) || name.toLowerCase() === "copilot.iss") {
      rmSync(full, { recursive: true, force: true });
      console.log(`stripped Copilot path → ${full}`);
      removed += 1;
      continue;
    }
    try {
      if (statSync(full).isDirectory() && !name.startsWith(".")) {
        walkRemoveNamed(full, names, depth + 1);
      }
    } catch {
      /* ignore */
    }
  }
}

walkRemoveNamed(payloadRoot, new Set(["copilot", "copilot-sdk", "copilot-shim"]));

const leftover = [
  resolve(payloadRoot, "resources", "app", "extensions", "copilot"),
  resolve(payloadRoot, "extensions", "copilot"),
].filter((dir) => existsSync(dir));
if (leftover.length) {
  console.error("strip-copilot-payload: Copilot extension still present");
  process.exit(1);
}

if (removed === 0) {
  console.log("strip-copilot-payload: Copilot paths were already absent");
}
