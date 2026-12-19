#!/usr/bin/env node
/**
 * Replace leftover VS Code / Copilot UI strings in the fetched Code-OSS tree.
 * Extension API cannot rename onboarding/About/welcome copy that lives in TypeScript.
 *
 * Identifier-safe rules:
 * - rewrite user-facing "Copilot" only inside quoted strings on non-comment lines
 * - never prefix-rewrite workbench.action.chat.open* (that mutates unrelated command IDs)
 * - leave CSP-hashed HTML untouched; rewriting "VS Code" there blocks webview bootstrap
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
  ["VS Code", "AI-HUB IDE"],
];

// Rewrite only command-link call sites. Core command IDs must stay unique.
const COMMAND_LINK_REWRITES = [
  ["command:workbench.action.chat.openInSidebar", "command:aihub.openChat"],
  ["command:workbench.action.chat.triggerSetupAnonymousWithoutDialog", "command:aihub.openChat"],
  ["command:workbench.action.chat.triggerSetup", "command:aihub.openChat"],
  ["command:workbench.action.chat.open", "command:aihub.openChat"],
];

const SKIP_DIR = new Set(["node_modules", ".git", "out-build"]);
const EXT = /\.(js|ts|json|html|xml|css|desktop|iss|txt|md)$/i;
const IDENTIFIER_LIKE = /^[A-Za-z0-9_.:-]+$/;

let filesChanged = 0;

function rewriteExactCommandLink(text, from, to) {
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`${escaped}(?![A-Za-z0-9_])`, "g"), to);
}

function rewriteQuotedSegment(full) {
  const quote = full[0];
  const inner = full.slice(1, -1);
  if (inner === "Copilot") return `${quote}AI-HUB Chat${quote}`;
  if (!/\bCopilot\b/.test(inner)) return full;
  if (IDENTIFIER_LIKE.test(inner)) return full;
  return quote + inner.replace(/\bCopilot\b/g, "AI-HUB Chat") + quote;
}

function rewriteQuotedCopilotOnLine(line) {
  const trimmed = line.trim();
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("*") ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("#")
  ) {
    return line.replace(/\bCopilot\b/g, "AI-HUB Chat");
  }
  return line
    .replace(/"(?:\\.|[^"\\])*"/g, rewriteQuotedSegment)
    .replace(/'(?:\\.|[^'\\])*'/g, rewriteQuotedSegment)
    .replace(/`(?:\\.|[^`\\])*`/g, rewriteQuotedSegment);
}

function rewriteQuotedCopilot(text) {
  return text.split(/\r?\n/).map(rewriteQuotedCopilotOnLine).join("\n");
}

function brandText(text) {
  let next = text;
  for (const [from, to] of REPLACEMENTS) {
    if (next.includes(from)) {
      next = next.split(from).join(to);
    }
  }
  next = rewriteQuotedCopilot(next);
  for (const [from, to] of COMMAND_LINK_REWRITES) {
    next = rewriteExactCommandLink(next, from, to);
  }
  return next;
}

function walk(dir, depth = 0) {
  if (depth > 12) return;
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const full = join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      if (SKIP_DIR.has(name)) continue;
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
    // Hashed inline scripts must keep their original bytes, including "VS Code" comments.
    if (/\.html$/i.test(name) && /script-src[^;]*'sha256-/.test(text)) continue;
    const next = brandText(text);
    if (next !== text) {
      writeFileSync(full, next);
      filesChanged += 1;
    }
  }
}

walk(root);
console.log(`apply-core-branding: files=${filesChanged} root=${root}`);
if (filesChanged === 0) {
  console.log("apply-core-branding: no matching strings (tree may already be branded)");
}
