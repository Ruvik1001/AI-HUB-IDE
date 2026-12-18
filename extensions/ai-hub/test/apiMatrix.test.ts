import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  actionableApiMessage,
  evaluateProductVersion,
  httpStatusKind,
} from "../src/apiMatrixPure";

describe("apiMatrixPure", () => {
  it("accepts pilot 0.2 versions", () => {
    assert.equal(evaluateProductVersion("0.2.0-pilot").ok, true);
    assert.equal(evaluateProductVersion("0.2.1").ok, true);
  });

  it("accepts 0.3 expand range with caution", () => {
    const r = evaluateProductVersion("0.3.0");
    assert.equal(r.ok, true);
    assert.match(String(r.message), /expand\/contract|0\.3/);
  });

  it("flags incompatible majors with actionable text", () => {
    const r = evaluateProductVersion("1.0.0");
    assert.equal(r.ok, false);
    assert.match(String(r.message), /incompatible|Upgrade AI-HUB Platform/i);
  });

  it("actionable unreachable message includes DNS/VPN/TLS", () => {
    assert.match(actionableApiMessage("unreachable"), /livez|DNS|VPN|TLS/i);
  });

  it("maps HTTP statuses to diagnostic kinds", () => {
    assert.equal(httpStatusKind(401), "unauthorized");
    assert.equal(httpStatusKind(403), "forbidden");
    assert.equal(httpStatusKind(429), "rate_limit");
    assert.equal(httpStatusKind(503), "server_error");
    assert.equal(httpStatusKind(200), null);
  });
});
