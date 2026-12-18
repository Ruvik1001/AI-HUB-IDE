/**
 * Local AI Manager dashboard state — only factual fields; null = unknown/absent.
 */

import type { HardwareFacts, ModelRecommendation, SelectionPolicyId } from "./localAiRecommendPure";

export type RuntimeConnectionState =
  | "disconnected"
  | "connecting"
  | "online"
  | "degraded"
  | "auth_required"
  | "version_stale";

export type DashboardState = {
  connection: RuntimeConnectionState;
  connectionDetail: string;
  runtimeVersion: string | null;
  apiVersion: string | null;
  adapter: string | null;
  uptimeSec: number | null;
  hardware: HardwareFacts;
  loadedModels: string[];
  installedModels: Array<{ id: string; name?: string }>;
  catalogCount: number | null;
  residency: Record<string, unknown> | null;
  schedulePolicy: SelectionPolicyId | null;
  cloudFallbackAllowed: boolean | null;
  selectedModelId: string | null;
  recommendations: ModelRecommendation[];
  storage: Record<string, unknown> | null;
  estimatedSavingsNote: string | null; // never invent $ amounts
  lastError: string | null;
  lastHardwareSequence: number | null;
  reconnectAttempts: number;
};

export function emptyDashboard(): DashboardState {
  return {
    connection: "disconnected",
    connectionDetail: "Runtime not contacted",
    runtimeVersion: null,
    apiVersion: null,
    adapter: null,
    uptimeSec: null,
    hardware: {
      totalRamMb: null,
      availableRamMb: null,
      totalVramMb: null,
      availableVramMb: null,
      diskFreeMb: null,
      pressure: null,
      sequence: null,
      cgroupLimitMb: null,
    },
    loadedModels: [],
    installedModels: [],
    catalogCount: null,
    residency: null,
    schedulePolicy: null,
    cloudFallbackAllowed: null,
    selectedModelId: null,
    recommendations: [],
    storage: null,
    estimatedSavingsNote: null,
    lastError: null,
    lastHardwareSequence: null,
    reconnectAttempts: 0,
  };
}

export function applyHealth(
  state: DashboardState,
  health: Record<string, unknown> | null,
  err?: string
): DashboardState {
  if (err) {
    return {
      ...state,
      connection: state.reconnectAttempts > 0 ? "degraded" : "disconnected",
      connectionDetail: err,
      lastError: err,
      reconnectAttempts: state.reconnectAttempts + 1,
    };
  }
  if (!health) {
    return { ...state, connection: "disconnected", connectionDetail: "empty_health" };
  }
  const ok = health.ok === true;
  return {
    ...state,
    connection: ok ? "online" : "degraded",
    connectionDetail: String(health.detail || (ok ? "ok" : "not_ready")),
    runtimeVersion: strOrNull(health.runtime_version),
    apiVersion: strOrNull(health.api_version),
    adapter: strOrNull(health.adapter),
    uptimeSec: typeof health.uptime_sec === "number" ? health.uptime_sec : null,
    lastError: ok ? null : String(health.detail || "not_ready"),
    reconnectAttempts: ok ? 0 : state.reconnectAttempts,
  };
}

export function mergeHardware(state: DashboardState, facts: HardwareFacts): DashboardState {
  return {
    ...state,
    hardware: facts,
    lastHardwareSequence: facts.sequence,
  };
}

/** Detect meaningful RAM shrink (e.g. Docker) for UI refresh — factual delta only. */
export function ramChangedMaterially(
  prev: HardwareFacts,
  next: HardwareFacts,
  thresholdMb = 512
): boolean {
  if (prev.availableRamMb == null || next.availableRamMb == null) {
    return prev.availableRamMb !== next.availableRamMb;
  }
  return Math.abs(prev.availableRamMb - next.availableRamMb) >= thresholdMb;
}

function strOrNull(v: unknown): string | null {
  return typeof v === "string" && v.length ? v : null;
}
