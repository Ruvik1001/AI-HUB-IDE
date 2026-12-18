/** Pure formatting helpers — no vscode import (unit-testable). */

export type CompatResultView = {
  ok: boolean;
  apiUrl: string;
  livez?: string;
  readyz?: string;
  healthStatus?: string;
  hubId?: string;
  deploymentVersion?: string;
  apiProductVersion?: string;
  authenticated: boolean;
  errors: string[];
  warnings: string[];
};

export function formatDiagnostics(r: CompatResultView): string {
  const lines = [
    `AI-HUB connection diagnostics`,
    `apiUrl: ${r.apiUrl}`,
    `ok: ${r.ok}`,
    `livez: ${r.livez ?? "n/a"}`,
    `readyz: ${r.readyz ?? "n/a"}`,
    `health: ${r.healthStatus ?? "n/a"}`,
    `hubId: ${r.hubId ?? "n/a"}`,
    `deploymentVersion: ${r.deploymentVersion ?? "n/a"}`,
    `apiProductVersion: ${r.apiProductVersion ?? "n/a"}`,
    `authenticated: ${r.authenticated}`,
  ];
  for (const w of r.warnings) lines.push(`warn: ${w}`);
  for (const e of r.errors) lines.push(`error: ${e}`);
  return lines.join("\n");
}
