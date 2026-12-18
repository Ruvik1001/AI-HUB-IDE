/**
 * Capability discovery → UI actions.
 * Unsupported / config_required / disabled must not render as available actions.
 */

export type FeatureCap = { status?: string; label?: string; detail?: string };

/** Statuses that may surface as available Hub actions in the IDE. */
export const ACTIONABLE_STATUSES = new Set([
  "ready",
  "beta",
  "degraded",
  "experimental",
]);

export function isFeatureActionable(status: string | undefined | null): boolean {
  return ACTIONABLE_STATUSES.has(String(status || "").trim().toLowerCase());
}

/** Filter feature map to keys the UI may treat as available actions. */
export function actionableFeatureKeys(
  features: Record<string, FeatureCap> | undefined | null
): string[] {
  if (!features) return [];
  return Object.entries(features)
    .filter(([, v]) => isFeatureActionable(v?.status))
    .map(([k]) => k)
    .sort();
}

/** Keys that must not be offered as “available” actions. */
export function blockedFeatureKeys(
  features: Record<string, FeatureCap> | undefined | null
): string[] {
  if (!features) return [];
  return Object.entries(features)
    .filter(([, v]) => !isFeatureActionable(v?.status))
    .map(([k]) => k)
    .sort();
}

export function capabilitiesGateSummary(
  features: Record<string, FeatureCap> | undefined | null
): string {
  const ok = actionableFeatureKeys(features);
  const blocked = blockedFeatureKeys(features);
  return [
    `actionable: ${ok.length ? ok.join(", ") : "(none)"}`,
    `blocked: ${blocked.length ? blocked.join(", ") : "(none)"}`,
  ].join("\n");
}
