import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  actionableFeatureKeys,
  blockedFeatureKeys,
  capabilitiesGateSummary,
  isFeatureActionable,
} from "../src/capabilitiesGatePure";

describe("capabilitiesGatePure", () => {
  const features = {
    chat: { status: "ready" },
    sandbox: { status: "disabled" },
    models: { status: "config_required" },
    mcp: { status: "beta" },
    tenancy: { status: "unsupported" },
    tasks: { status: "degraded" },
  };

  it("allows ready/beta/degraded/experimental only", () => {
    assert.equal(isFeatureActionable("ready"), true);
    assert.equal(isFeatureActionable("experimental"), true);
    assert.equal(isFeatureActionable("config_required"), false);
    assert.equal(isFeatureActionable("unsupported"), false);
  });

  it("splits actionable vs blocked keys", () => {
    assert.deepEqual(actionableFeatureKeys(features), ["chat", "mcp", "tasks"]);
    assert.deepEqual(blockedFeatureKeys(features), ["models", "sandbox", "tenancy"]);
  });

  it("summary lists both buckets", () => {
    const s = capabilitiesGateSummary(features);
    assert.match(s, /actionable:.*chat/);
    assert.match(s, /blocked:.*sandbox/);
  });
});
