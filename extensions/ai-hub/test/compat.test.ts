import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseEnginesMinimum, uniqueNormalizedPaths, versionGte } from "../src/compatPure";

describe("compatPure", () => {
  it("parses engines minimum", () => {
    assert.equal(parseEnginesMinimum("^1.90.0"), "1.90.0");
    assert.equal(parseEnginesMinimum(undefined), null);
  });

  it("compares versions", () => {
    assert.equal(versionGte("1.107.1", "1.90.0"), true);
    assert.equal(versionGte("1.89.0", "1.90.0"), false);
    assert.equal(versionGte("1.90.0", "1.90.0"), true);
  });

  it("dedupes install paths", () => {
    const u = uniqueNormalizedPaths([
      "C:\\ide\\extensions\\ai-hub",
      "c:/ide/extensions/ai-hub",
      "c:/users/x/.aihub-ide/extensions/other",
    ]);
    assert.equal(u.length, 2);
  });
});
