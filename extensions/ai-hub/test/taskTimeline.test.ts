import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatCostFooter, timelineFromToolTrace } from "../src/taskTimeline";

describe("taskTimeline", () => {
  it("builds plan/tool/summary steps", () => {
    const steps = timelineFromToolTrace(
      [{ id: "1", tool: "local_read", ok: true, args: "f.ts", result: "ok", duration_ms: 12 }],
      { plan: "read then edit", summary: "done" }
    );
    assert.equal(steps[0].kind, "plan");
    assert.ok(steps.some((s) => s.kind === "tool" && s.title === "local_read"));
    assert.ok(steps.some((s) => s.kind === "summary"));
  });

  it("marks approval pending", () => {
    const steps = timelineFromToolTrace([
      { tool: "local_run", needs_approval: true, args: "rm -rf", ok: true },
    ]);
    assert.ok(steps.some((s) => s.kind === "approval" && s.state === "pending"));
  });

  it("formats cost footer", () => {
    assert.match(formatCostFooter("Day $0.01", "cheap"), /Day \$0\.01/);
    assert.match(formatCostFooter("Day $0.01", "cheap"), /tier=cheap/);
  });
});
