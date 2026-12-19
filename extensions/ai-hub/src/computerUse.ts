/** Opt-in local computer-use. Default off. Execution stays on this machine. */
import { spawn } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import * as vscode from "vscode";

const DEFAULT_URL = "http://127.0.0.1:8742";

function secretPath(): string {
  return path.join(os.homedir(), ".aihub", "computer-use", "secret.txt");
}

export function computerUseEnabled(): boolean {
  return vscode.workspace.getConfiguration("aihub").get<boolean>("computerUseEnabled") === true;
}

export async function startComputerUse(output: vscode.OutputChannel): Promise<void> {
  if (!computerUseEnabled()) {
    void vscode.window.showWarningMessage(
      "Computer-use is off. Enable aihub.computerUseEnabled and set an allowlist first."
    );
    return;
  }
  const allow = vscode.workspace.getConfiguration("aihub").get<string[]>("computerUseAllowlist") || [];
  if (!allow.length) {
    void vscode.window.showErrorMessage("Computer-use requires aihub.computerUseAllowlist.");
    return;
  }
  const pick = await vscode.window.showWarningMessage(
    "Start local computer-use on THIS machine? Dangerous actions still require confirmation.",
    { modal: true },
    "Enable"
  );
  if (pick !== "Enable") return;
  const script =
    vscode.workspace.getConfiguration("aihub").get<string>("computerUseScript") ||
    "";
  const args = ["--enable", ...allow.flatMap((w) => ["--allow", w])];
  const fallback = path.join(os.homedir(), ".aihub", "computer-use", "server.py");
  const target = script && fs.existsSync(script) ? script : fs.existsSync(fallback) ? fallback : "";
  if (!target) {
    void vscode.window.showErrorMessage(
      "Computer-use server.py not found. Set aihub.computerUseScript or copy apps/computer-use/server.py to ~/.aihub/computer-use/server.py."
    );
    return;
  }
  spawn("python", [target, ...args], { detached: true, stdio: "ignore", windowsHide: true }).unref();
  output.appendLine(`[computer-use] start requested allow=${allow.join(",")}`);
}

export async function computerUseHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${DEFAULT_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export function readComputerUseSecret(): string | null {
  try {
    const p = secretPath();
    if (!fs.existsSync(p)) return null;
    const s = fs.readFileSync(p, "utf8").trim();
    return s.length >= 16 ? s : null;
  } catch {
    return null;
  }
}
