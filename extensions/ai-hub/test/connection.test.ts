import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatDiagnostics } from "../src/connectionFormat";

describe("formatDiagnostics", () => {
  it("includes apiUrl and errors without secrets", () => {
    const text = formatDiagnostics({
      ok: false,
      apiUrl: "http://localhost:8000",
      authenticated: false,
      errors: ["livez unreachable: network"],
      warnings: ["Not logged in"],
    });
    assert.match(text, /localhost:8000/);
    assert.match(text, /livez unreachable/);
    assert.doesNotMatch(text, /Bearer|password|eyJ/i);
  });
});
