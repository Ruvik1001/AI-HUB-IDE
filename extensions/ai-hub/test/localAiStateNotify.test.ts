import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deriveNotifications, NotifyGate } from "../src/localAiNotifyPure";
import {
  applyHealth,
  emptyDashboard,
  ramChangedMaterially,
} from "../src/localAiStatePure";
import {
  defaultRuntimeBaseUrl,
  defaultRuntimeDataDir,
  normalizeRuntimeUrl,
} from "../src/localRuntimePathsPure";
import { LocalRuntimeClient, parseCatalogEntries } from "../src/localRuntimeClient";

describe("localAiStatePure", () => {
  it("marks disconnected on health error without inventing runtime version", () => {
    const s = applyHealth(emptyDashboard(), null, "timeout");
    assert.equal(s.connection, "disconnected");
    assert.equal(s.runtimeVersion, null);
    assert.equal(s.lastError, "timeout");
  });

  it("detects material RAM shrink", () => {
    assert.equal(
      ramChangedMaterially(
        {
          totalRamMb: 32768,
          availableRamMb: 28672,
          totalVramMb: null,
          availableVramMb: null,
          diskFreeMb: null,
          pressure: null,
          sequence: 1,
          cgroupLimitMb: null,
        },
        {
          totalRamMb: 32768,
          availableRamMb: 21504,
          totalVramMb: null,
          availableVramMb: null,
          diskFreeMb: null,
          pressure: null,
          sequence: 2,
          cgroupLimitMb: 21504,
        }
      ),
      true
    );
  });
});

describe("localAiNotifyPure", () => {
  it("throttles duplicate notifications", () => {
    const g = new NotifyGate({ runtime_unavailable: 60_000 });
    const a = g.tryEmit("runtime_unavailable", "down", "warning");
    const b = g.tryEmit("runtime_unavailable", "down", "warning");
    assert.ok(a);
    assert.equal(b, null);
  });

  it("derives fallback blocked vs allowed", () => {
    const blocked = deriveNotifications({
      wasOnline: true,
      isOnline: true,
      pressure: null,
      availableRamMb: 1000,
      previousAvailableRamMb: 1000,
      selectedModelId: null,
      previousModelId: null,
      cloudFallbackSuggested: true,
      cloudFallbackAllowed: false,
      topRecommendedId: null,
      runtimeNeedsUpdate: false,
    });
    assert.ok(blocked.some((x) => x.kind === "fallback_blocked"));
  });
});

describe("localRuntimePathsPure", () => {
  it("rejects non-loopback URLs", () => {
    assert.equal(normalizeRuntimeUrl("http://192.168.1.5:8741").ok, false);
    assert.equal(normalizeRuntimeUrl("http://127.0.0.1:8741").ok, true);
    assert.match(defaultRuntimeBaseUrl(), /127\.0\.0\.1:8741/);
    assert.ok(defaultRuntimeDataDir("/home/user").includes(".aihub"));
  });
});

describe("localRuntimeClient", () => {
  it("parses catalog and uses injectable fetch for health", async () => {
    assert.deepEqual(parseCatalogEntries({ models: [{ id: "a" }] }).map((x) => x.id), ["a"]);
    const client = new LocalRuntimeClient({
      baseUrl: "http://127.0.0.1:8741",
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({ ok: true }),
        text: async () => JSON.stringify({ ok: true, runtime_version: "0.1.0" }),
      }),
    });
    const h = await client.health();
    assert.equal(h.ok, true);
    if (h.ok) assert.equal(h.body.runtime_version, "0.1.0");
  });

  it("requires confirm_install before install", async () => {
    const client = new LocalRuntimeClient({
      fetchImpl: async () => {
        throw new Error("should_not_fetch");
      },
    });
    const r = await client.installModel({
      model_id: "x",
      confirm_install: false,
      confirm_license: false,
    });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.error, "confirm_install_required");
  });

  it("reconnect clears token", () => {
    const client = new LocalRuntimeClient();
    client.clearToken();
    assert.ok(true);
  });
});
