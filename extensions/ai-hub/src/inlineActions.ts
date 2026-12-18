import * as vscode from "vscode";
import { cfg } from "./api";
import { buildInlinePrompt, type InlineActionId } from "./inlineActionsPure";
import { pathLooksSensitive } from "./paths";

export type ChatPoster = {
  reveal: () => void;
  post: (payload: Record<string, unknown>) => void;
  /** Trigger send via slash-free path */
  sendText: (text: string) => Promise<void>;
};

export function registerInlineActions(
  context: vscode.ExtensionContext,
  chat: ChatPoster
): void {
  const run = (action: InlineActionId) => async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      void vscode.window.showErrorMessage("AI Hub: open a file and select code first");
      return;
    }
    const filePath = editor.document.uri.fsPath;
    if (pathLooksSensitive(filePath)) {
      void vscode.window.showWarningMessage("AI Hub: blocked sensitive path");
      return;
    }
    let selection = editor.document.getText(editor.selection);
    if (!selection.trim()) {
      // Require explicit selection — never silently use whole file without consent
      const useFile = await vscode.window.showWarningMessage(
        "No selection. Use entire file as visible context?",
        "Use file",
        "Cancel"
      );
      if (useFile !== "Use file") return;
      selection = editor.document.getText().slice(0, 8000);
    }

    let diagnostics: string[] | undefined;
    if (action === "fixDiagnostics") {
      diagnostics = vscode.languages
        .getDiagnostics(editor.document.uri)
        .slice(0, 30)
        .map((d) => `L${d.range.start.line + 1}: ${d.message}`);
      if (!diagnostics.length) {
        void vscode.window.showInformationMessage("AI Hub: no diagnostics on this file");
        return;
      }
    }

    const built = buildInlinePrompt({
      action,
      filePath,
      languageId: editor.document.languageId,
      selection,
      diagnostics,
    });

    // Prefer agent/ask modes that show diffs for mutating intents
    if (action === "refactor" || action === "fixDiagnostics") {
      const mode = cfg().get<string>("sessionMode");
      if (mode === "ask") {
        await cfg().update("sessionMode", "agent", vscode.ConfigurationTarget.Global);
      }
    }

    chat.reveal();
    chat.post({
      type: "system",
      text: `Inline action «${action}» · ${built.contextLabel} (diff-first: review pending edits before accept)`,
    });
    await chat.sendText(built.message);
  };

  const cmds: Array<[string, InlineActionId]> = [
    ["aihub.inline.explain", "explain"],
    ["aihub.inline.refactor", "refactor"],
    ["aihub.inline.generateTests", "generateTests"],
    ["aihub.inline.codeReview", "codeReview"],
    ["aihub.inline.fixDiagnostics", "fixDiagnostics"],
    ["aihub.inline.documentation", "documentation"],
  ];
  for (const [id, action] of cmds) {
    context.subscriptions.push(vscode.commands.registerCommand(id, run(action)));
  }
}
