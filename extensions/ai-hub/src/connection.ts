/**
 * AI-HUB Server connection diagnostics — Extension API only (no core patches).
 * Tokens stay in SecretStorage; this module never logs secrets.
 */
import { apiUrl, cfg, token } from "./api";
import {
  actionableApiMessage,
  evaluateProductVersion,
  httpStatusKind,
} from "./apiMatrixPure";
import { formatDiagnostics, type CompatResultView } from "./connectionFormat";

export type CompatResult = CompatResultView;
export { formatDiagnostics };

async function probe(
  path: string,
  opts?: { auth?: boolean }
): Promise<{ status: number; body: Record<string, unknown> | null; error?: string }> {
  const url = `${apiUrl()}${path}`;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), cfg().get<number>("connectionTimeoutMs") || 8000);
    const headers: Record<string, string> = {};
    if (opts?.auth && token()) {
      headers.Authorization = `Bearer ${token()}`;
    }
    const res = await fetch(url, { signal: ctrl.signal, headers });
    clearTimeout(t);
    const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return { status: res.status, body };
  } catch (e) {
    return { status: 0, body: null, error: e instanceof Error ? e.message : String(e) };
  }
}

function pushHttpDiag(
  status: number,
  bucket: { errors: string[]; warnings: string[] },
  asError = false
): void {
  const kind = httpStatusKind(status);
  if (!kind) return;
  const msg = actionableApiMessage(kind, `HTTP ${status}`);
  if (asError || status === 401 || status >= 500) bucket.errors.push(msg);
  else bucket.warnings.push(msg);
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
    errors.push(actionableApiMessage("unreachable", live.error || "network"));
    return result;
  }
  result.livez = live.status === 200 ? "ok" : `http_${live.status}`;
  if (live.status !== 200) {
    errors.push(`livez HTTP ${live.status}`);
    pushHttpDiag(live.status, { errors, warnings }, true);
  }

  const ready = await probe("/readyz");
  if (ready.error) {
    errors.push(`readyz error: ${ready.error}`);
  } else {
    result.readyz = ready.status === 200 ? "ok" : `http_${ready.status}`;
    if (ready.status !== 200) {
      errors.push(actionableApiMessage("not_ready", `HTTP ${ready.status}`));
      pushHttpDiag(ready.status, { errors, warnings });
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

  // Product capabilities (auth when available) — also surfaces contract block
  const caps = await probe("/api/v1/product/capabilities", { auth: Boolean(token()) });
  if (caps.status === 200 && caps.body) {
    result.apiProductVersion =
      caps.body.version != null ? String(caps.body.version) : undefined;
    const contract = caps.body.contract as Record<string, unknown> | undefined;
    if (contract?.api_major && String(contract.api_major) !== "v1") {
      errors.push(
        actionableApiMessage("incompatible", `api_major=${String(contract.api_major)}`)
      );
    }
  } else if (caps.status === 401) {
    warnings.push(actionableApiMessage("unauthorized", "capabilities"));
  } else if (caps.status === 403) {
    warnings.push(actionableApiMessage("forbidden", "capabilities"));
  } else if (caps.status === 429) {
    warnings.push(actionableApiMessage("rate_limit", "capabilities"));
  } else if (caps.status >= 500) {
    errors.push(actionableApiMessage("server_error", `capabilities HTTP ${caps.status}`));
  } else if (caps.status === 404) {
    warnings.push("capabilities endpoint missing — older hub; proceed with caution");
  } else if (caps.status !== 0) {
    pushHttpDiag(caps.status, { errors, warnings });
  }

  const productEval = evaluateProductVersion(result.apiProductVersion);
  if (productEval.message) {
    if (productEval.ok) warnings.push(productEval.message);
    else errors.push(productEval.message);
  }

  if (!result.authenticated) {
    warnings.push(actionableApiMessage("auth"));
  }

  result.ok = errors.length === 0;
  return result;
}
