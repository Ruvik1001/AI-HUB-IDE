import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  nextStep,
  normalizeHubUrl,
  tlsExpectation,
  wizardSummary,
  type WizardState,
} from "../src/setupWizardPure";

describe("setupWizardPure", () => {
  it("normalizes hub URLs", () => {
    assert.equal(normalizeHubUrl("https://hub.example.com/").ok, true);
    assert.equal(
      (normalizeHubUrl("https://hub.example.com/") as { url: string }).url,
      "https://hub.example.com"
    );
    assert.equal(normalizeHubUrl("not a url").ok, false);
  });

  it("warns on insecure http", () => {
    assert.equal(tlsExpectation("http://localhost:8000").warnInsecure, true);
    assert.equal(tlsExpectation("https://hub.example.com").requireTls, true);
  });

  it("advances steps", () => {
    const s: WizardState = {
      step: "url",
      apiUrl: "http://localhost:8000",
      tlsOk: true,
      authenticated: true,
      productVersion: "0.2.0-pilot",
      workspaceSelected: true,
      errors: [],
    };
    assert.equal(nextStep(s), "done");
    assert.match(wizardSummary(s), /Signed in: yes/);
  });
});
