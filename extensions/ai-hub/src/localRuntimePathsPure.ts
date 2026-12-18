/**
 * Cross-platform path helpers for Local Runtime discovery.
 * No platform-specific hardcoding of drive letters or shell commands.
 */

import * as os from "os";
import * as path from "path";

export const DEFAULT_RUNTIME_PORT = 8741;

/** Default loopback base URL (never invent LAN hosts). */
export function defaultRuntimeBaseUrl(): string {
  return `http://127.0.0.1:${DEFAULT_RUNTIME_PORT}`;
}

/** Normalize user-provided Runtime URL — loopback only by default. */
export function normalizeRuntimeUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const s = (raw || "").trim().replace(/\/+$/, "");
  if (!s) return { ok: false, error: "empty_url" };
  let u: URL;
  try {
    u = new URL(s.includes("://") ? s : `http://${s}`);
  } catch {
    return { ok: false, error: "invalid_url" };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return { ok: false, error: "unsupported_protocol" };
  }
  const host = (u.hostname || "").toLowerCase();
  if (!["127.0.0.1", "localhost", "::1"].includes(host)) {
    return { ok: false, error: "non_loopback_refused" };
  }
  return { ok: true, url: `${u.protocol}//${u.host}` };
}

/** Default data dir under user home — works on win32/darwin/linux. */
export function defaultRuntimeDataDir(home?: string): string {
  return path.join(home ?? os.homedir(), ".aihub", "local-runtime");
}

export function defaultSecretFilePath(home?: string): string {
  return path.join(defaultRuntimeDataDir(home), "secret.txt");
}

export function joinRuntimePath(...parts: string[]): string {
  return path.join(...parts);
}
