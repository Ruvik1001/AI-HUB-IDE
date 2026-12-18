/** Pure IDE ↔ Platform API matrix helpers. */

export const EXTENSION_API_MAJOR = "v1";
export const MIN_PRODUCT_HINT = "0.2.0";

export function actionableApiMessage(kind: string, detail?: string): string {
  const map: Record<string, string> = {
    unreachable:
      "Cannot reach AI-HUB Server. Check aihub.apiUrl, network/VPN, and that the API container is up (GET /livez).",
    not_ready:
      "Server is up but not ready (GET /readyz). Wait for database/migrations or check Platform deploy docs.",
    incompatible:
      "Server API product version is incompatible with this extension. Upgrade AI-HUB Platform to a /api/v1 pilot release (≥0.2.x) or pin an older IDE extension.",
    auth:
      "Not authenticated. Use “AI Hub: Login”. Tokens are stored in SecretStorage, not settings.json.",
  };
  const base = map[kind] || "AI-HUB Server compatibility issue.";
  return detail ? `${base} (${detail})` : base;
}

/** Return warning/error if product version string looks incompatible with pilot matrix. */
export function evaluateProductVersion(version: string | undefined): {
  ok: boolean;
  message?: string;
} {
  if (!version) return { ok: true };
  // Accept 0.2.x-pilot / 0.2.0 / strings containing 0.2
  if (/\b0\.2(\.|-|$)/.test(version) || version.includes("0.2")) {
    return { ok: true };
  }
  // Explicit major bump hint
  if (/\b0\.[3-9]\b/.test(version) || /\b[1-9]\.\d/.test(version)) {
    return {
      ok: false,
      message: actionableApiMessage("incompatible", `got ${version}, extension targets ~${MIN_PRODUCT_HINT}+ /api/${EXTENSION_API_MAJOR}`),
    };
  }
  return {
    ok: true,
    message: actionableApiMessage("incompatible", `unrecognized ${version}; proceed with caution`),
  };
}
