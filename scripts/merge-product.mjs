#!/usr/bin/env node
/**
 * Merge AI-HUB branding onto the pinned Code-OSS product.json.
 * Replacing the upstream file drops packaging fields (quality/AppX, built-ins).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const overlayPath = join(ROOT, "product", "product.json");
const cacheDir = join(ROOT, ".cache", "vscode");
const cacheProduct = join(cacheDir, "product.json");

if (!existsSync(cacheDir)) {
  console.error("merge-product: missing .cache/vscode; run fetch-upstream first");
  process.exit(1);
}

let upstreamText;
try {
  upstreamText = execFileSync("git", ["-C", cacheDir, "show", "HEAD:product.json"], {
    encoding: "utf8",
  });
} catch {
  if (!existsSync(cacheProduct)) {
    console.error("merge-product: cannot read upstream product.json");
    process.exit(1);
  }
  upstreamText = readFileSync(cacheProduct, "utf8");
}

const upstream = JSON.parse(upstreamText);
const overlay = JSON.parse(readFileSync(overlayPath, "utf8"));
const merged = { ...upstream, ...overlay };

// Independent OSS distribution has no Microsoft quality channel.
// A truthy quality also enables Node compile-cache generation, which launches
// the packaged GUI and times out on the Windows installer runner.
delete merged.quality;

// Code-OSS 1.151.0 onboarding asserts product.defaultChatAgent at module load.
// Keep a required stub, but do not inherit GitHub Copilot IDs or endpoints.
merged.defaultChatAgent = {
  extensionId: "aihub.disabled-chat-agent",
  chatExtensionId: "aihub.disabled-chat",
  chatExtensionOutputId: "aihub.disabled-chat.log",
  chatExtensionOutputExtensionStateCommand: "aihub.disabledChat.extensionState",
  documentationUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  termsStatementUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  privacyStatementUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  skusDocumentationUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  optimizeUsageDocumentationUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  publicCodeMatchesUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  managePlanUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  upgradePlanUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  signUpUrl: "https://github.com/Ruvik1001/AI-HUB-IDE#readme",
  provider: {
    default: { id: "aihub", name: "AI-HUB" },
    enterprise: { id: "aihub-enterprise", name: "AI-HUB Enterprise" },
    google: { id: "google", name: "Google" },
    apple: { id: "apple", name: "Apple" },
    microsoft: { id: "microsoft", name: "Microsoft" },
  },
  providerExtensionId: "vscode.github-authentication",
  providerUriSetting: "aihub.disabledChat.uri",
  providerScopes: [["read:user"], ["user:email"], ["read:user"]],
  entitlementUrl: "",
  entitlementSignupLimitedUrl: "",
  chatQuotaExceededContext: "aihub.disabledChat.quotaExceeded",
  completionsQuotaExceededContext: "aihub.disabledCompletions.quotaExceeded",
  walkthroughCommand: "aihub.disabledChat.walkthrough",
  completionsMenuCommand: "aihub.disabledChat.toggleStatusMenu",
  chatRefreshTokenCommand: "aihub.disabledChat.refreshToken",
  generateCommitMessageCommand: "aihub.disabledChat.generateCommitMessage",
  resolveMergeConflictsCommand: "aihub.disabledChat.resolveMergeConflicts",
  completionsAdvancedSetting: "aihub.disabledChat.advanced",
  completionsEnablementSetting: "aihub.disabledChat.enable",
  nextEditSuggestionsSetting: "aihub.disabledChat.nextEditSuggestions.enabled",
  tokenEntitlementUrl: "",
  mcpRegistryDataUrl: "",
  mcpConnectorsUrl: "",
  managedSettingsUrl: "",
};

delete merged.trustedExtensionAuthAccess;
delete merged.voiceWsUrl;
delete merged.copilotVersions;

// CLI extension install iterates this list. Keep an array, but do not inherit
// Microsoft Copilot auto-update IDs from upstream.
merged.builtInExtensionsEnabledWithAutoUpdates = [];

merged.extensionsGallery = overlay.extensionsGallery;
merged.updateUrl = "";
merged.enableTelemetry = false;

// Hide Code-OSS built-in Chat/Copilot surfaces. AI-HUB IDE uses the ai-hub webview.
merged.configurationDefaults = {
  ...(typeof merged.configurationDefaults === "object" && merged.configurationDefaults
    ? merged.configurationDefaults
    : {}),
  "chat.disableAIFeatures": true,
  "chat.commandCenter.enabled": false,
  "chat.titleBar.openInAgentsWindow.enabled": false,
};

// Overlay historically used an empty built-in list. Keep upstream OSS debug
// extensions unless the overlay supplies a non-empty replacement.
if (!Array.isArray(overlay.builtInExtensions) || overlay.builtInExtensions.length === 0) {
  merged.builtInExtensions = Array.isArray(upstream.builtInExtensions)
    ? upstream.builtInExtensions
    : [];
}

if (!Array.isArray(merged.builtInExtensions)) {
  console.error("merge-product: builtInExtensions missing after merge");
  process.exit(1);
}
if (!Array.isArray(merged.builtInExtensionsEnabledWithAutoUpdates)) {
  console.error("merge-product: builtInExtensionsEnabledWithAutoUpdates must be an array");
  process.exit(1);
}
if (!merged.defaultChatAgent || merged.defaultChatAgent.extensionId !== "aihub.disabled-chat-agent") {
  console.error("merge-product: defaultChatAgent stub missing");
  process.exit(1);
}

const text = JSON.stringify(merged, null, 2) + "\n";
if (text.includes("marketplace.visualstudio.com") || text.includes("gallery.vsassets.io")) {
  console.error("merge-product: Marketplace URL leaked into merged product.json");
  process.exit(1);
}
if (text.includes("GitHub.copilot") || text.includes("github.copilot")) {
  console.error("merge-product: GitHub Copilot product hooks leaked into merged product.json");
  process.exit(1);
}
if (!text.includes("AI-HUB IDE") || !text.includes("open-vsx.org")) {
  console.error("merge-product: branding or Open VSX gallery missing");
  process.exit(1);
}
if (merged.configurationDefaults?.["chat.disableAIFeatures"] !== true) {
  console.error("merge-product: built-in chat must stay disabled by default");
  process.exit(1);
}
if (/"quality"\s*:/.test(text)) {
  console.error("merge-product: merged product.json must omit quality");
  process.exit(1);
}

writeFileSync(cacheProduct, text);
console.log(
  `merged product.json → ${cacheProduct} (builtInExtensions=${merged.builtInExtensions.length}, quality=${merged.quality || "unset"}, defaultChatAgent=${merged.defaultChatAgent.extensionId})`
);
