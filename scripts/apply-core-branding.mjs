#!/usr/bin/env node
/**
 * Replace leftover VS Code / Copilot UI strings in the fetched Code-OSS tree.
 * Extension API cannot rename onboarding/About/welcome copy that lives in TypeScript.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.argv[2] || "");
if (!root || !existsSync(root)) {
  console.error("usage: apply-core-branding.mjs <.cache/vscode or payload>");
  process.exit(1);
}

const REPLACEMENTS = [
  ["Welcome to Visual Studio Code", "Welcome to AI-HUB IDE"],
  ["Welcome to VS Code", "Welcome to AI-HUB IDE"],
  ["GitHub Copilot", "AI-HUB Chat"],
  ["github.copilot", "aihub.disabled-chat"],
  ["GitHub.copilot", "aihub.disabled-chat"],
  ["Visual Studio Code", "AI-HUB IDE"],
];

const SKIP_DIR = new Set([
  "node_modules",
  ".git",
  "out-build",
  "extensions",
]);

const EXT = /\.(js|ts|json|html|xml|css|desktop|iss|txt|md)$/i;

let filesChanged = 0;
let hits = 0;

function walk(dir, depth = 0) {
  if (depth > 12) return;
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (SKIP_DIR.has(name) && depth < 3 && name === "extensions") {
      // Keep built-in extension sources except we still rebrand product-facing copies later.
    }
    const full = join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      if (name === ".git" || name === "node_modules") continue;
      walk(full, depth + 1);
      continue;
    }
    if (!EXT.test(name)) continue;
    if (/license|notice|third.?party/i.test(name)) continue;
    if (st.size > 4_000_000) continue;
    let text;
    try {
      text = readFileSync(full, "utf8");
    } catch {
      continue;
    }
    let next = text;
    for (const [from, to] of REPLACEMENTS) {
      if (next.includes(from)) {
        next = next.split(from).join(to);
      }
    }
    // Route default chat/onboarding commands to the AI-HUB chat webview.
    next = next.replaceAll("workbench.action.chat.open", "aihub.openChat");
    next = next.replaceAll("workbench.action.chat.openInSidebar", "aihub.openChat");
    if (next !== text) {
      writeFileSync(full, next);
      filesChanged += 1;
      hits += 1;
    }
  }
}

walk(root);
console.log(`apply-core-branding: files=${filesChanged} root=${root}`);
if (filesChanged === 0) {
  console.log("apply-core-branding: no matching strings (tree may already be branded)");
}
