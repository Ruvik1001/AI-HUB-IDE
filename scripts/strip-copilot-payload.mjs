#!/usr/bin/env node
/**
 * Remove the upstream Copilot chat extension from a packaged Code-OSS payload.
 * Code-OSS 1.151.0 ships resources/app/extensions/copilot even when product.json
 * no longer names GitHub Copilot as the default chat agent.
 */
import { existsSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const payloadRoot = resolve(process.argv[2] || "");
if (!payloadRoot) {
  console.error("usage: strip-copilot-payload.mjs <payload-root>");
  process.exit(1);
}

const candidates = [
  resolve(payloadRoot, "resources", "app", "extensions", "copilot"),
  resolve(payloadRoot, "extensions", "copilot"),
];

let removed = 0;
for (const dir of candidates) {
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`stripped Copilot extension → ${dir}`);
    removed += 1;
  }
}

const leftover = candidates.filter((dir) => existsSync(dir));
if (leftover.length) {
  console.error("strip-copilot-payload: Copilot extension still present");
  process.exit(1);
}

if (removed === 0) {
  console.log("strip-copilot-payload: Copilot extension folder was already absent");
}
