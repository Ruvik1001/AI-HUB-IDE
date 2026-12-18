import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildInlinePrompt } from "../src/inlineActionsPure";

describe("inlineActionsPure", () => {
  it("includes explicit context label and selection", () => {
    const built = buildInlinePrompt({
      action: "explain",
      filePath: "src/foo.ts",
      languageId: "typescript",
      selection: "const x = 1;",
    });
    assert.match(built.contextLabel, /src\/foo\.ts/);
    assert.match(built.message, /Context \(explicit\)/);
    assert.match(built.message, /const x = 1/);
    assert.equal(built.chars, "const x = 1;".length);
  });

  it("embeds diagnostics for fix action", () => {
    const built = buildInlinePrompt({
      action: "fixDiagnostics",
      filePath: "a.ts",
      languageId: "typescript",
      selection: "x",
      diagnostics: ["L1: unused"],
    });
    assert.match(built.message, /Diagnostics/);
    assert.match(built.message, /unused/);
  });
});
