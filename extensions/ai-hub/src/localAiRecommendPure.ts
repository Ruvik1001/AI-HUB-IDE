/**
 * Model recommendations from live hardware snapshot + catalog.
 * Never invent missing RAM/VRAM — mark unknown and refuse unsafe claims.
 * Fits are re-evaluated whenever available RAM changes (e.g. Docker shrink).
 */

export type HardwareFacts = {
  totalRamMb: number | null;
  availableRamMb: number | null;
  totalVramMb: number | null;
  availableVramMb: number | null;
  diskFreeMb: number | null;
  pressure: string | null;
  sequence: number | null;
  cgroupLimitMb: number | null;
};

export type CatalogModel = {
  id: string;
  name: string;
  sizeBytes?: number | null;
  ramMbEstimate?: number | null;
  vramMbEstimate?: number | null;
  contextWindow?: number | null;
  qualityByTask?: Record<string, number>;
  capabilities?: Record<string, boolean>;
  license?: string | null;
  supportedRuntimes?: string[];
  quantization?: string | null;
  weightFormat?: string | null;
};

export type ModelRecommendation = {
  modelId: string;
  name: string;
  tier: "recommended" | "alternative" | "unsafe";
  reason: string;
  expectedRamMb: number | null;
  expectedDiskMb: number | null;
  qualityHint: number | null;
  license: string | null;
  capabilities: string[];
  compatible: boolean;
  limitations: string[];
};

export type SelectionPolicyId =
  | "auto"
  | "performance"
  | "economy"
  | "privacy_first"
  | "manual"
  | "cloud_only";

export const POLICY_DESCRIPTIONS: Record<SelectionPolicyId, string> = {
  auto: "Balance quality and resource fit from the live hardware snapshot.",
  performance: "Prefer higher quality when models fit safely.",
  economy: "Prefer smaller footprint among safe models.",
  privacy_first: "Local only — never suggest cloud fallback.",
  manual: "Use the model you pick; no automatic switches.",
  cloud_only: "Do not use local models for Hub routing (Runtime may still be managed).",
};

/** Conservative estimate aligned with Runtime MemoryEstimator spirit — null if unknown. */
export function estimateRamMb(model: CatalogModel, contextTokens = 4096): number | null {
  const ctxPad = Math.max(256, Math.floor((contextTokens / 1024) * 64));
  const safety = 1.15;
  if (typeof model.ramMbEstimate === "number" && model.ramMbEstimate > 0) {
    // Catalog RAM is often weights-only; add KV/runtime pad + safety margin
    return Math.ceil((model.ramMbEstimate + ctxPad + 512) * safety);
  }
  if (typeof model.sizeBytes === "number" && model.sizeBytes > 0) {
    const weightsMb = Math.ceil((model.sizeBytes / (1024 * 1024)) * 1.15);
    return Math.ceil((weightsMb + ctxPad + 512) * safety);
  }
  return null;
}

export function estimateDiskMb(model: CatalogModel): number | null {
  if (typeof model.sizeBytes === "number" && model.sizeBytes > 0) {
    return Math.ceil(model.sizeBytes / (1024 * 1024));
  }
  return null;
}

/**
 * Usable pool: min(available * fraction, cgroup) when known.
 * Returns null if available RAM unknown — caller must not fake a fit.
 */
export function usableRamMb(
  facts: HardwareFacts,
  maxMemoryFraction = 0.85
): number | null {
  if (facts.availableRamMb == null || facts.availableRamMb < 0) return null;
  let pool = Math.floor(facts.availableRamMb * Math.min(0.95, Math.max(0.1, maxMemoryFraction)));
  if (facts.cgroupLimitMb != null && facts.cgroupLimitMb > 0) {
    pool = Math.min(pool, facts.cgroupLimitMb);
  }
  return pool;
}

export function recommendModels(
  facts: HardwareFacts,
  catalog: CatalogModel[],
  opts?: {
    taskType?: string;
    policy?: SelectionPolicyId;
    activeAdapter?: string;
    maxMemoryFraction?: number;
    contextTokens?: number;
  }
): ModelRecommendation[] {
  const policy = opts?.policy ?? "auto";
  const task = opts?.taskType ?? "general_reasoning";
  const adapter = (opts?.activeAdapter || "").toLowerCase();
  const ctx = opts?.contextTokens ?? 4096;
  const usable = usableRamMb(facts, opts?.maxMemoryFraction ?? 0.85);
  const out: ModelRecommendation[] = [];

  for (const m of catalog) {
    const limitations: string[] = [];
    const expectedRam = estimateRamMb(m, ctx);
    const expectedDisk = estimateDiskMb(m);
    const caps = Object.entries(m.capabilities || {})
      .filter(([, v]) => v)
      .map(([k]) => k);
    const quality =
      typeof m.qualityByTask?.[task] === "number"
        ? m.qualityByTask![task]!
        : typeof m.qualityByTask?.["general_reasoning"] === "number"
          ? m.qualityByTask!["general_reasoning"]!
          : null;

    let compatible = true;
    if (adapter && m.supportedRuntimes?.length) {
      const norms = m.supportedRuntimes.map((x) =>
        x.toLowerCase().replace(/[._-]/g, "")
      );
      const an = adapter.replace(/[._-]/g, "");
      if (!norms.includes(an) && !m.supportedRuntimes.map((x) => x.toLowerCase()).includes(adapter)) {
        compatible = false;
        limitations.push("runtime_mismatch");
      }
    }
    if (expectedDisk != null && facts.diskFreeMb != null && expectedDisk > facts.diskFreeMb) {
      compatible = false;
      limitations.push("insufficient_disk");
    }
    if (usable == null) {
      limitations.push("available_ram_unknown");
    } else if (expectedRam == null) {
      limitations.push("ram_estimate_unknown");
    } else if (expectedRam > usable) {
      compatible = false;
      limitations.push(`ram_budget need=${expectedRam} usable=${usable}`);
    }
    if (facts.pressure === "critical") {
      limitations.push("memory_pressure_critical");
    }

    let tier: ModelRecommendation["tier"] = "unsafe";
    let reason = limitations[0] || "not_evaluated";
    if (compatible && usable != null && expectedRam != null && expectedRam <= usable) {
      if (policy === "cloud_only") {
        tier = "alternative";
        reason = "cloud_only_policy_local_optional";
      } else if (policy === "economy") {
        tier = expectedRam < usable * 0.45 ? "recommended" : "alternative";
        reason = "economy_fit";
      } else if (policy === "performance") {
        tier = (quality ?? 0) >= 0.7 ? "recommended" : "alternative";
        reason = "performance_fit";
      } else {
        tier = "recommended";
        reason = "safe_fit";
      }
    } else {
      reason = limitations.join(";") || "unsafe";
    }

    out.push({
      modelId: m.id,
      name: m.name || m.id,
      tier,
      reason,
      expectedRamMb: expectedRam,
      expectedDiskMb: expectedDisk,
      qualityHint: quality,
      license: m.license ?? null,
      capabilities: caps,
      compatible: compatible && tier !== "unsafe",
      limitations,
    });
  }

  // Sort: recommended first, then by quality (perf) or smaller RAM (economy)
  out.sort((a, b) => {
    const rank = (t: string) => (t === "recommended" ? 0 : t === "alternative" ? 1 : 2);
    const dr = rank(a.tier) - rank(b.tier);
    if (dr !== 0) return dr;
    if (policy === "economy") {
      return (a.expectedRamMb ?? 1e9) - (b.expectedRamMb ?? 1e9);
    }
    return (b.qualityHint ?? 0) - (a.qualityHint ?? 0);
  });
  return out;
}

/** Extract facts from Runtime hardware JSON — missing fields stay null. */
export function factsFromHardwarePayload(raw: unknown): HardwareFacts {
  const empty: HardwareFacts = {
    totalRamMb: null,
    availableRamMb: null,
    totalVramMb: null,
    availableVramMb: null,
    diskFreeMb: null,
    pressure: null,
    sequence: null,
    cgroupLimitMb: null,
  };
  if (!raw || typeof raw !== "object") return empty;
  const o = raw as Record<string, unknown>;
  const mem = (o.memory && typeof o.memory === "object" ? o.memory : o) as Record<string, unknown>;
  const disk = (o.disk && typeof o.disk === "object" ? o.disk : {}) as Record<string, unknown>;
  const gpus = Array.isArray(o.gpus) ? o.gpus : [];
  let totalV: number | null = null;
  let freeV: number | null = null;
  if (gpus.length && typeof gpus[0] === "object" && gpus[0]) {
    const g = gpus[0] as Record<string, unknown>;
    totalV = numOrNull(g.vram_total_mb);
    freeV = numOrNull(g.vram_free_mb);
  }
  return {
    totalRamMb: numOrNull(mem.total_mb),
    availableRamMb: numOrNull(mem.available_mb),
    totalVramMb: totalV,
    availableVramMb: freeV,
    diskFreeMb: numOrNull(disk.free_mb),
    pressure: typeof mem.pressure === "string" ? mem.pressure : null,
    sequence: numOrNull(o.sequence),
    cgroupLimitMb: numOrNull(mem.cgroup_limit_mb),
  };
}

function numOrNull(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v !== "unknown" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}
