/** Agent task timeline — map Hub tool traces into ordered UI steps. */

export type TimelineStepState = "pending" | "running" | "success" | "failure" | "cancelled";

export type TimelineStep = {
  id: string;
  kind: "plan" | "tool" | "approval" | "output" | "error" | "summary";
  title: string;
  detail?: string;
  state: TimelineStepState;
  durationMs?: number;
};

export function timelineFromToolTrace(
  trace: unknown,
  opts?: { plan?: string; summary?: string; error?: string }
): TimelineStep[] {
  const steps: TimelineStep[] = [];
  if (opts?.plan) {
    steps.push({
      id: "plan",
      kind: "plan",
      title: "Plan",
      detail: String(opts.plan).slice(0, 2000),
      state: "success",
    });
  }
  const arr = Array.isArray(trace) ? trace : [];
  arr.forEach((raw, i) => {
    if (!raw || typeof raw !== "object") return;
    const step = raw as Record<string, unknown>;
    const ok = step.ok !== false;
    const tool = String(step.tool || step.name || `step-${i}`);
    const id = String(step.id || `tool-${i}-${tool}`);
    const durationMs =
      typeof step.duration_ms === "number"
        ? step.duration_ms
        : typeof step.durationMs === "number"
          ? step.durationMs
          : undefined;
    const needsApproval = Boolean(step.needs_approval || step.approval_required);
    if (needsApproval) {
      steps.push({
        id: `${id}-approval`,
        kind: "approval",
        title: `Approval: ${tool}`,
        detail: String(step.args || step.summary || "").slice(0, 400),
        state: "pending",
      });
    }
    steps.push({
      id,
      kind: "tool",
      title: tool,
      detail: `${String(step.args || "")}${step.result ? ` → ${String(step.result)}` : ""}`.slice(
        0,
        400
      ),
      state: ok ? "success" : "failure",
      durationMs: typeof durationMs === "number" ? durationMs : undefined,
    });
  });
  if (opts?.error) {
    steps.push({
      id: "error",
      kind: "error",
      title: "Error",
      detail: String(opts.error).slice(0, 2000),
      state: "failure",
    });
  }
  if (opts?.summary) {
    steps.push({
      id: "summary",
      kind: "summary",
      title: "Summary",
      detail: String(opts.summary).slice(0, 2000),
      state: "success",
    });
  }
  return steps;
}

export function formatCostFooter(usageFooter: string | undefined, tier: unknown): string {
  const parts: string[] = [];
  if (usageFooter) parts.push(String(usageFooter));
  if (tier) parts.push(`tier=${tier}`);
  return parts.join(" · ");
}
