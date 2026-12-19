/**
 * Detect or start Local Runtime. Weights never ship inside the IDE installer.
 */
import { spawn } from "child_process";
import * as vscode from "vscode";
import { LocalRuntimeClient } from "./localRuntimeClient";
import { defaultRuntimeBaseUrl } from "./localRuntimePathsPure";

export async function detectRuntime(client?: LocalRuntimeClient): Promise<{
  ok: boolean;
  error?: string;
}> {
  const c = client || new LocalRuntimeClient({ timeoutMs: 2500 });
  const health = await c.health();
  if (health.ok) return { ok: true };
  return { ok: false, error: health.error };
}

export async function ensureRuntimeStarted(
  output: vscode.OutputChannel
): Promise<{ ok: true } | { ok: false; error: string }> {
  const client = new LocalRuntimeClient({
    baseUrl:
      vscode.workspace.getConfiguration("aihub").get<string>("localRuntimeUrl") ||
      defaultRuntimeBaseUrl(),
    timeoutMs: 2500,
  });
  const first = await detectRuntime(client);
  if (first.ok) return { ok: true };

  const cmd =
    vscode.workspace.getConfiguration("aihub").get<string>("localRuntimeCommand") ||
    "aihub-local-runtime";
  output.appendLine(`[local-runtime] not reachable (${first.error}); starting ${cmd} serve`);
  try {
    const child = spawn(cmd, ["serve"], {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });
    child.unref();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      error: `Local Runtime is not running and could not be started (${msg}). Install/start aihub-local-runtime, then retry.`,
    };
  }

  for (let i = 0; i < 12; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const again = await detectRuntime(client);
    if (again.ok) return { ok: true };
  }
  return {
    ok: false,
    error:
      "Local Runtime did not become healthy on loopback. Start it explicitly; model weights are not bundled in the IDE.",
  };
}
