import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { actionableApiMessage, evaluateProductVersion } from "../src/apiMatrixPure";

describe("apiMatrixPure", () => {
  it("accepts pilot 0.2 versions", () => {
    assert.equal(evaluateProductVersion("0.2.0-pilot").ok, true);
    assert.equal(evaluateProductVersion("0.2.1").ok, true);
  });

  it("flags incompatible majors with actionable text", () => {
    const r = evaluateProductVersion("1.0.0");
    assert.equal(r.ok, false);
    assert.match(String(r.message), /incompatible|Upgrade AI-HUB Platform/i);
  });

  it("actionable unreachable message", () => {
    assert.match(actionableApiMessage("unreachable"), /livez/);
  });
});
