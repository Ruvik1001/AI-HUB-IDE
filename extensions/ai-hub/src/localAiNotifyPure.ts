/**
 * Throttled / deduped Local AI notifications — avoid nag spam.
 */

export type NotifyKind =
  | "runtime_unavailable"
  | "runtime_reconnected"
  | "memory_pressure"
  | "ram_shortage"
  | "model_switched"
  | "cloud_fallback"
  | "fallback_blocked"
  | "recommended_model"
  | "runtime_update";

export type NotifyEvent = {
  kind: NotifyKind;
  message: string;
  severity: "info" | "warning" | "error";
  at: number;
};

const DEFAULT_COOLDOWN_MS: Record<NotifyKind, number> = {
  runtime_unavailable: 60_000,
  runtime_reconnected: 30_000,
  memory_pressure: 120_000,
  ram_shortage: 120_000,
  model_switched: 45_000,
  cloud_fallback: 60_000,
  fallback_blocked: 60_000,
  recommended_model: 300_000,
  runtime_update: 3_600_000,
};

export class NotifyGate {
  private last = new Map<string, number>();

  constructor(private coolDowns: Partial<Record<NotifyKind, number>> = {}) {}

  /** Returns event if allowed, else null. */
  tryEmit(kind: NotifyKind, message: string, severity: NotifyEvent["severity"] = "info"): NotifyEvent | null {
    const key = `${kind}:${message.slice(0, 80)}`;
    const now = Date.now();
    const cd = this.coolDowns[kind] ?? DEFAULT_COOLDOWN_MS[kind] ?? 60_000;
    const prev = this.last.get(key) ?? 0;
    if (now - prev < cd) return null;
    this.last.set(key, now);
    return { kind, message, severity, at: now };
  }

  reset(): void {
    this.last.clear();
  }
}

export function deriveNotifications(input: {
  wasOnline: boolean;
  isOnline: boolean;
  pressure: string | null;
  availableRamMb: number | null;
  previousAvailableRamMb: number | null;
  selectedModelId: string | null;
  previousModelId: string | null;
  cloudFallbackSuggested: boolean;
  cloudFallbackAllowed: boolean | null;
  topRecommendedId: string | null;
  runtimeNeedsUpdate: boolean;
}): Array<{ kind: NotifyKind; message: string; severity: NotifyEvent["severity"] }> {
  const out: Array<{ kind: NotifyKind; message: string; severity: NotifyEvent["severity"] }> = [];
  if (input.wasOnline && !input.isOnline) {
    out.push({
      kind: "runtime_unavailable",
      message: "Local Runtime is unreachable. IDE remains usable; inference stays offline until reconnect.",
      severity: "warning",
    });
  }
  if (!input.wasOnline && input.isOnline) {
    out.push({
      kind: "runtime_reconnected",
      message: "Local Runtime connection restored.",
      severity: "info",
    });
  }
  if (input.pressure === "critical" || input.pressure === "warn") {
    out.push({
      kind: "memory_pressure",
      message: `Memory pressure reported: ${input.pressure}.`,
      severity: input.pressure === "critical" ? "error" : "warning",
    });
  }
  if (
    input.previousAvailableRamMb != null &&
    input.availableRamMb != null &&
    input.previousAvailableRamMb - input.availableRamMb >= 2048
  ) {
    out.push({
      kind: "ram_shortage",
      message: `Available RAM dropped (${input.previousAvailableRamMb} → ${input.availableRamMb} MiB). Recommendations refreshed.`,
      severity: "warning",
    });
  }
  if (
    input.previousModelId &&
    input.selectedModelId &&
    input.previousModelId !== input.selectedModelId
  ) {
    out.push({
      kind: "model_switched",
      message: `Selected local model changed to ${input.selectedModelId}.`,
      severity: "info",
    });
  }
  if (input.cloudFallbackSuggested && input.cloudFallbackAllowed === false) {
    out.push({
      kind: "fallback_blocked",
      message: "Cloud fallback suggested by fit, but policy forbids it.",
      severity: "warning",
    });
  } else if (input.cloudFallbackSuggested && input.cloudFallbackAllowed === true) {
    out.push({
      kind: "cloud_fallback",
      message: "No safe local model fit — cloud fallback is allowed by policy.",
      severity: "info",
    });
  }
  if (input.topRecommendedId) {
    out.push({
      kind: "recommended_model",
      message: `Recommended local model: ${input.topRecommendedId}`,
      severity: "info",
    });
  }
  if (input.runtimeNeedsUpdate) {
    out.push({
      kind: "runtime_update",
      message: "Local Runtime reports a client/runtime version mismatch — update recommended.",
      severity: "warning",
    });
  }
  return out;
}
