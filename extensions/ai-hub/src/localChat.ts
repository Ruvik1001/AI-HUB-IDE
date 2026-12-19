/**
 * Chat against Local Runtime on loopback. Inference stays in Runtime, not Extension Host.
 */
import * as vscode from "vscode";
import { LocalRuntimeClient } from "./localRuntimeClient";
import { defaultRuntimeBaseUrl } from "./localRuntimePathsPure";
import { ensureRuntimeStarted } from "./localRuntimeStart";
import { replyFromRuntimeBody } from "./localChatPure";

export { replyFromRuntimeBody };

export async function chatViaLocalRuntime(opts: {
  output: vscode.OutputChannel;
  message: string;
  modelId?: string;
}): Promise<{ ok: true; reply: string; model: string } | { ok: false; error: string }> {
  const started = await ensureRuntimeStarted(opts.output);
  if (!started.ok) return started;
  const client = new LocalRuntimeClient({
    baseUrl:
      vscode.workspace.getConfiguration("aihub").get<string>("localRuntimeUrl") ||
      defaultRuntimeBaseUrl(),
    timeoutMs: 120_000,
  });
  const auth = await client.ensureAuth();
  if (!auth.ok) {
    return { ok: false, error: `Local Runtime auth failed: ${auth.error}` };
  }
  const modelId =
    opts.modelId ||
    vscode.workspace.getConfiguration("aihub").get<string>("localModelId") ||
    undefined;
  const res = await client.chatCompletions({
    model: modelId,
    messages: [{ role: "user", content: opts.message }],
  });
  if (!res.ok) {
    return { ok: false, error: `Local Runtime chat failed: ${res.error}` };
  }
  const reply = replyFromRuntimeBody(res.body).trim();
  if (!reply) return { ok: false, error: "Local Runtime returned an empty reply" };
  return {
    ok: true,
    reply,
    model: String(res.body.model || modelId || "local"),
  };
}
