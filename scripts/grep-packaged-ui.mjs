#!/usr/bin/env node
/**
 * Fail if packaged UI still contains Microsoft/Copilot product strings.
 * Usage: node scripts/grep-packaged-ui.mjs <payload-or-source-root>
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.argv[2] || "");
if (!root || !existsSync(root)) {
  console.error("usage: grep-packaged-ui.mjs <root>");
  process.exit(1);
}

const NEEDLES = [
  "GitHub Copilot",
  "Welcome to VS Code",
  "Visual Studio Code",
  "Get More Out of Copilot",
  "Chat with Copilot",
  "Use AI features with Copilot",
  "Get started with VS Code",
  "Setup VS Code",
];
const SKIP = new Set([".git", "node_modules", "ThirdPartyNotices.txt", "LICENSE.txt", "license.txt"]);
const EXT = /\.(js|json|html|xml|css|txt|desktop)$/i;

const hits = [];

function walk(dir, depth = 0) {
  if (depth > 14) return;
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      walk(full, depth + 1);
      continue;
    }
    if (!EXT.test(name) || st.size > 4_000_000) continue;
    if (/license|notice|third.?party/i.test(name)) continue;
    let text;
    try {
      text = readFileSync(full, "utf8");
    } catch {
      continue;
    }
    for (const needle of NEEDLES) {
      if (text.includes(needle)) {
        hits.push(`${full}: ${needle}`);
      }
    }
  }
}

function hashedScriptCspOk(file) {
  if (!existsSync(file)) return;
  const html = readFileSync(file, "utf8");
  const csp = html.match(/script-src[^"]*sha256-([A-Za-z0-9+/=]+)/);
  const script = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/);
  if (!csp || !script) {
    hits.push(`${file}: missing hashed webview bootstrap`);
    return;
  }
  const digest = createHash("sha256")
    .update(script[1].replace(/\r\n/g, "\n"), "utf8")
    .digest("base64");
  if (digest !== csp[1]) {
    hits.push(`${file}: CSP hash mismatch (webview bootstrap would be blocked)`);
  }
}

for (const rel of [
  join("src", "vs", "workbench", "contrib", "webview", "browser", "pre", "index.html"),
  join("out", "vs", "workbench", "contrib", "webview", "browser", "pre", "index.html"),
  join("vs", "workbench", "contrib", "webview", "browser", "pre", "index.html"),
]) {
  hashedScriptCspOk(join(root, rel));
}

walk(root);
if (hits.length) {
  console.error("grep-packaged-ui: leftover product strings:");
  for (const h of hits.slice(0, 50)) console.error(`  ${h}`);
  process.exit(1);
}
console.log("grep-packaged-ui: clean");
