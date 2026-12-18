import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  estimateRamMb,
  factsFromHardwarePayload,
  recommendModels,
  usableRamMb,
  type CatalogModel,
  type HardwareFacts,
} from "../src/localAiRecommendPure";

const large: CatalogModel = {
  id: "local/large",
  name: "Large",
  sizeBytes: 13_000_000_000,
  ramMbEstimate: 16000,
  qualityByTask: { general_reasoning: 0.85 },
  supportedRuntimes: ["llamacpp"],
  license: "Apache-2.0",
};
const compact: CatalogModel = {
  id: "local/compact",
  name: "Compact",
  sizeBytes: 1_800_000_000,
  ramMbEstimate: 4500,
  qualityByTask: { general_reasoning: 0.55 },
  supportedRuntimes: ["llamacpp"],
  license: "MIT",
};

describe("localAiRecommendPure", () => {
  it("does not invent available RAM", () => {
    const facts: HardwareFacts = {
      totalRamMb: 32768,
      availableRamMb: null,
      totalVramMb: null,
      availableVramMb: null,
      diskFreeMb: 100000,
      pressure: null,
      sequence: 1,
      cgroupLimitMb: null,
    };
    assert.equal(usableRamMb(facts), null);
    const rec = recommendModels(facts, [large, compact], { activeAdapter: "llamacpp" });
    assert.ok(rec.every((r) => r.limitations.includes("available_ram_unknown")));
  });

  it("recommends large at 28GiB available and switches after Docker shrink to 21GiB", () => {
    const snap28: HardwareFacts = {
      totalRamMb: 32768,
      availableRamMb: 28672,
      totalVramMb: null,
      availableVramMb: null,
      diskFreeMb: 200000,
      pressure: "normal",
      sequence: 1,
      cgroupLimitMb: null,
    };
    const r1 = recommendModels(snap28, [large, compact], {
      activeAdapter: "llamacpp",
      maxMemoryFraction: 0.85,
      policy: "auto",
    });
    const large1 = r1.find((x) => x.modelId === "local/large");
    assert.ok(large1);
    assert.equal(large1!.tier, "recommended");

    const snap21: HardwareFacts = {
      ...snap28,
      availableRamMb: 21504,
      cgroupLimitMb: 21504,
      sequence: 2,
    };
    const r2 = recommendModels(snap21, [large, compact], {
      activeAdapter: "llamacpp",
      maxMemoryFraction: 0.85,
      policy: "auto",
    });
    const large2 = r2.find((x) => x.modelId === "local/large");
    const compact2 = r2.find((x) => x.modelId === "local/compact");
    assert.ok(large2 && large2.tier === "unsafe");
    assert.ok(compact2 && compact2.tier === "recommended");
  });

  it("economy prefers smaller among safe fits", () => {
    const facts: HardwareFacts = {
      totalRamMb: 65536,
      availableRamMb: 50000,
      totalVramMb: null,
      availableVramMb: null,
      diskFreeMb: 200000,
      pressure: "normal",
      sequence: 1,
      cgroupLimitMb: null,
    };
    const r = recommendModels(facts, [large, compact], {
      policy: "economy",
      activeAdapter: "llamacpp",
    });
    assert.equal(r[0]?.modelId, "local/compact");
  });

  it("parses hardware payload without fabricating VRAM", () => {
    const f = factsFromHardwarePayload({
      sequence: 3,
      memory: { total_mb: 8192, available_mb: 6000, pressure: "normal" },
      disk: { free_mb: 1000 },
      gpus: [],
    });
    assert.equal(f.availableRamMb, 6000);
    assert.equal(f.totalVramMb, null);
    assert.equal(f.sequence, 3);
  });

  it("estimateRamMb returns null when no size metadata", () => {
    assert.equal(estimateRamMb({ id: "x", name: "x" }), null);
  });
});
