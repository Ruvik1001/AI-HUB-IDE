/**
 * AI-HUB Server connection diagnostics — Extension API only (no core patches).
 * Tokens stay in SecretStorage; this module never logs secrets.
 */
import { apiUrl, cfg, token } from "./api";
import { formatDiagnostics, type CompatResultView } from "./connectionFormat";

export type CompatResult = CompatResultView;
export { formatDiagnostics };

const MIN_API_HINT = "0.2.0";

async function probe(path: string): Promise<{ status: number; body: Record<string, unknown> | null; error?: string }> {
  const url = `${apiUrl()}${path}`;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), cfg().get<number>("connectionTimeoutMs") || 8000);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(t);
    const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return { status: res.status, body };
  } catch (e) {
    return { status: 0, body: null, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function runConnectionDiagnostics(): Promise<CompatResult> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const result: CompatResult = {
    ok: false,
    apiUrl: apiUrl(),
    authenticated: Boolean(token()),
    errors,
    warnings,
  };

  if (!result.apiUrl) {
    errors.push("aihub.apiUrl is empty");
    return result;
  }

  const live = await probe("/livez");
  if (live.error || live.status === 0) {
    errors.push(`livez unreachable: ${live.error || "network"}`);
    return result;
  }
  result.livez = live.status === 200 ? "ok" : `http_${live.status}`;
  if (live.status !== 200) errors.push(`livez HTTP ${live.status}`);

  const ready = await probe("/readyz");
  if (ready.error) {
    errors.push(`readyz error: ${ready.error}`);
  } else {
    result.readyz = ready.status === 200 ? "ok" : `http_${ready.status}`;
    if (ready.status !== 200) {
      errors.push(`readyz not ready (HTTP ${ready.status}) — database/deps may be down`);
    }
    if (ready.body) {
      result.hubId = ready.body.hub_id != null ? String(ready.body.hub_id) : undefined;
      result.deploymentVersion =
        ready.body.deployment_version != null
          ? String(ready.body.deployment_version)
          : ready.body.version != null
            ? String(ready.body.version)
            : undefined;
    }
  }

  const health = await probe("/health");
  if (!health.error && health.body) {
    result.healthStatus = health.body.status != null ? String(health.body.status) : undefined;
  }

  // Optional product capabilities (compat hint)
  const caps = await probe("/api/v1/product/capabilities");
  if (caps.status === 200 && caps.body) {
    result.apiProductVersion =
      caps.body.version != null ? String(caps.body.version) : undefined;
  } else if (caps.status === 401 || caps.status === 403) {
    warnings.push("capabilities endpoint requires auth — skipped version matrix");
  } else if (caps.status === 404) {
    warnings.push("capabilities endpoint missing — older hub; proceed with caution");
  }

  if (result.apiProductVersion && !String(result.apiProductVersion).includes(MIN_API_HINT.split(".")[0])) {
    warnings.push(
      `API product version ${result.apiProductVersion} — extension targets ~${MIN_API_HINT}+ (pilot)`
    );
  }

  if (!result.authenticated) {
    warnings.push("Not logged in — use “AI Hub: Login”; tokens use SecretStorage (not settings plaintext)");
  }

  result.ok = errors.length === 0;
  return result;
}
