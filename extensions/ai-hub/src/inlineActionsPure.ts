/** Build explicit, user-visible context for inline editor actions. */

export type InlineActionId =
  | "explain"
  | "refactor"
  | "generateTests"
  | "codeReview"
  | "fixDiagnostics"
  | "documentation";

const PROMPTS: Record<InlineActionId, string> = {
  explain: "Explain the following code clearly. Call out edge cases and complexity.",
  refactor: "Propose a focused refactor of the following code. Prefer small, safe steps.",
  generateTests: "Generate unit tests for the following code. Prefer the project's test style.",
  codeReview: "Review the following code for bugs, security issues, and maintainability.",
  fixDiagnostics: "Fix the listed diagnostics in the following code. Keep changes minimal.",
  documentation: "Write concise documentation (docstring/comments) for the following code.",
};

export function buildInlinePrompt(opts: {
  action: InlineActionId;
  filePath: string;
  languageId: string;
  selection: string;
  diagnostics?: string[];
}): { message: string; contextLabel: string; chars: number } {
  const sel = (opts.selection || "").slice(0, 8000);
  const chars = sel.length;
  const contextLabel = `${opts.filePath || "(untitled)"} · ${opts.languageId || "plaintext"} · ${chars} chars selected`;
  const diag =
    opts.action === "fixDiagnostics" && opts.diagnostics?.length
      ? `\n\nDiagnostics:\n${opts.diagnostics.slice(0, 20).map((d) => `- ${d}`).join("\n")}`
      : "";
  const message =
    `${PROMPTS[opts.action]}\n\n` +
    `Context (explicit): ${contextLabel}${diag}\n\n` +
    "```" +
    (opts.languageId || "") +
    "\n" +
    sel +
    "\n```";
  return { message, contextLabel, chars };
}
