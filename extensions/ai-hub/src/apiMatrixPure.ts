/** Pure IDE ↔ Platform API matrix helpers. */

export const EXTENSION_API_MAJOR = "v1";
export const MIN_PRODUCT_HINT = "0.2.0";
export const MAX_PRODUCT_HINT = "0.3.99";
export const EXTENSION_VERSION_HINT = "0.6.0";
export const PREVIOUS_EXTENSION_HINT = "0.5.4";
export const RECOMMENDED_HOST = "1.151.0";

export function actionableApiMessage(kind: string, detail?: string): string {
  const map: Record<string, string> = {
    unreachable:
      "Cannot reach AI-HUB Server. Check aihub.apiUrl, DNS/VPN/TLS, and that the API container is up (GET /livez).",
    not_ready:
      "Server is up but not ready (GET /readyz). Wait for database/migrations or check Platform deploy docs (migration pending).",
    incompatible:
      "Server API product version is incompatible with this extension. Upgrade AI-HUB Platform to a /api/v1 pilot release (≥0.2.x) or pin an older IDE extension.",
    auth:
      "Not authenticated. Use “AI Hub: Login”. Tokens are stored in SecretStorage, not settings.json.",
    unauthorized:
      "Authentication failed (HTTP 401). Refresh the session or sign in again; expired tokens are cleared on logout/revoke.",
    forbidden:
      "Access denied (HTTP 403). Check Hub role, project grants, or MCP tool grants.",
    rate_limit:
      "Rate limited (HTTP 429). Back off and retry; provider or Hub quota may be exhausted.",
    server_error:
      "Hub returned a server error (5xx). Retry later or check Platform ops / worker health.",
  };
  const base = map[kind] || "AI-HUB Server compatibility issue.";
  return detail ? `${base} (${detail})` : base;
}

/** Map HTTP status from Hub probes to diagnostic kind. */
export function httpStatusKind(status: number): string | null {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 429) return "rate_limit";
  if (status >= 500 && status <= 599) return "server_error";
  return null;
}

/** Return warning/error if product version string looks incompatible with pilot matrix. */
export function evaluateProductVersion(version: string | undefined): {
  ok: boolean;
  message?: string;
} {
  if (!version) return { ok: true };
  // Accept 0.2.x-pilot / 0.2.0 / 0.3.x within contract max
  if (/\b0\.2(\.|-|$)/.test(version) || version.includes("0.2")) {
    return { ok: true };
  }
  if (/\b0\.3(\.|-|$)/.test(version) || version.includes("0.3")) {
    return {
      ok: true,
      message: `Product ${version} is within expand/contract range (≤${MAX_PRODUCT_HINT}); verify capabilities before relying on new fields.`,
    };
  }
  // Explicit major bump hint
  if (/\b0\.[4-9]\b/.test(version) || /\b[1-9]\.\d/.test(version)) {
    return {
      ok: false,
      message: actionableApiMessage(
        "incompatible",
        `got ${version}, extension targets ~${MIN_PRODUCT_HINT}+ /api/${EXTENSION_API_MAJOR}`
      ),
    };
  }
  return {
    ok: true,
    message: actionableApiMessage("incompatible", `unrecognized ${version}; proceed with caution`),
  };
}
