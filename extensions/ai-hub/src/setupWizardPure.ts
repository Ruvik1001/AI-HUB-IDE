/** Pure helpers for first-run Hub connection wizard (unit-tested). */

export type WizardStep =
  | "url"
  | "tls"
  | "auth"
  | "capabilities"
  | "workspace"
  | "done";

export type WizardState = {
  step: WizardStep;
  apiUrl: string;
  tlsOk: boolean | null;
  authenticated: boolean;
  productVersion?: string;
  workspaceSelected: boolean;
  errors: string[];
};

export function normalizeHubUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const t = (raw || "").trim().replace(/\/+$/, "");
  if (!t) return { ok: false, error: "URL is empty" };
  let u: URL;
  try {
    u = new URL(t.includes("://") ? t : `https://${t}`);
  } catch {
    return { ok: false, error: "Invalid URL" };
  }
  if (!/^https?:$/i.test(u.protocol)) {
    return { ok: false, error: "Only http(s) URLs are allowed" };
  }
  return { ok: true, url: `${u.protocol}//${u.host}${u.pathname}`.replace(/\/+$/, "") };
}

export function tlsExpectation(url: string): { requireTls: boolean; warnInsecure: boolean } {
  const https = /^https:/i.test(url);
  return { requireTls: https, warnInsecure: !https };
}

export function nextStep(state: WizardState): WizardStep {
  if (!state.apiUrl) return "url";
  if (state.tlsOk === null) return "tls";
  if (!state.authenticated) return "auth";
  if (!state.productVersion && state.errors.length === 0) return "capabilities";
  if (!state.workspaceSelected) return "workspace";
  return "done";
}

export function wizardSummary(state: WizardState): string {
  const lines = [
    `Hub URL: ${state.apiUrl || "(not set)"}`,
    `TLS probe: ${state.tlsOk === null ? "pending" : state.tlsOk ? "ok" : "failed"}`,
    `Signed in: ${state.authenticated ? "yes" : "no"}`,
    `Product version: ${state.productVersion || "(unknown)"}`,
    `Workspace: ${state.workspaceSelected ? "selected" : "not selected"}`,
  ];
  if (state.errors.length) lines.push(`Errors: ${state.errors.join("; ")}`);
  return lines.join("\n");
}
