#!/usr/bin/env node
/**
 * Hide leftover Code-OSS Agents Window / built-in Chat chrome in AI-HUB IDE.
 * Settings alone do not reliably remove the title-bar Agents Window button.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.argv[2] || "");
if (!root || !existsSync(root)) {
  console.error("usage: hide-builtin-ai-chrome.mjs <.cache/vscode or payload>");
  process.exit(1);
}

const SKIP_DIR = new Set(["node_modules", ".git", "out-build"]);
let filesChanged = 0;

const TITLEBAR_WHEN_TS =
  /when:\s*ContextKeyExpr\.and\(\s*OPEN_AGENTS_WINDOW_PRECONDITION,\s*ContextKeyExpr\.notEquals\(`config\.\$\{ChatConfiguration\.TitleBarOpenInAgentsWindowEnabled\}`,\s*false\),\s*\)/;
const TITLEBAR_WHEN_JS =
  /when:\s*ContextKeyExpr\.and\(\s*OPEN_AGENTS_WINDOW_PRECONDITION,\s*ContextKeyExpr\.notEquals\(`config\.\$\{ChatConfiguration\.TitleBarOpenInAgentsWindowEnabled\}`,\s*false\)\s*\)/;

function patch(text, file) {
  let next = text;
  if (/agentSessionsActions\.(ts|js)$/.test(file)) {
    next = next.replace(TITLEBAR_WHEN_TS, "when: ContextKeyExpr.false()");
    next = next.replace(TITLEBAR_WHEN_JS, "when: ContextKeyExpr.false()");
  }
  if (/chatStatusEntry\.(ts|js)$/.test(file)) {
    next = next.replace(
      /if \(!sentiment\.hidden\) \{/,
      'if (!sentiment.hidden && this.configurationService.getValue("chat.disableAIFeatures") !== true) {'
    );
  }
  if (/openInAgents\.css$/.test(file)) {
    next = next.replace(
      /\.monaco-workbench \.open-in-agents-titlebar-widget \{\s*display:\s*inline-flex;/,
      ".monaco-workbench .open-in-agents-titlebar-widget {\n\tdisplay: none !important;"
    );
    if (!next.includes("aihub-hide-chat-status")) {
      next +=
        "\n/* aihub-hide-chat-status */\n.monaco-workbench .part.statusbar > .items-container > .statusbar-item[id=\"chat.statusBarEntry\"],\n.monaco-workbench .part.statusbar > .items-container > .statusbar-item[id*=\"chat.statusBarEntry\"] {\n\tdisplay: none !important;\n}\n";
    }
  }
  if (/gettingStarted\.css$/.test(file) && !next.includes("aihub-hide-agents-banner")) {
    next +=
      "\n/* aihub-hide-agents-banner */\n.monaco-workbench .getting-started-category.agents-banner,\n.monaco-workbench .agents-banner {\n\tdisplay: none !important;\n}\n";
  }
  if (/chat\.shared\.contribution\.(ts|js)$/.test(file)) {
    next = next.replace(
      /(\[ChatAIDisabledSettingId\]:\s*\{[\s\S]*?default:\s*)false/,
      "$1true"
    );
    next = next.replace(
      /(\[ChatConfiguration\.TitleBarOpenInAgentsWindowEnabled\]:\s*\{[\s\S]*?default:\s*)true/,
      "$1false"
    );
    next = next.replace(
      /(ChatConfiguration2\["TitleBarOpenInAgentsWindowEnabled"\][\s\S]{0,400}?default:\s*)true/,
      "$1false"
    );
  }
  return next;
}

function walk(dir, depth = 0) {
  if (depth > 16) return;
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
    if (!/(agentSessionsActions|chatStatusEntry|chat\.shared\.contribution)\.(ts|js)$/.test(name) && name !== "openInAgents.css" && name !== "gettingStarted.css") {
      continue;
    }
    if (st.size > 4_000_000) continue;
    let text;
    try {
      text = readFileSync(full, "utf8");
    } catch {
      continue;
    }
    const next = patch(text, name);
    if (next !== text) {
      writeFileSync(full, next);
      filesChanged += 1;
    }
  }
}

walk(root);
console.log(`hide-builtin-ai-chrome: files=${filesChanged} root=${root}`);
