/**
 * First-run Hub connection wizard — VS Code QuickPick/InputBox only (no core patches).
 */
import * as vscode from "vscode";
import { api, cfg, importTokenPair, loginWithPassword, token } from "./api";
import { runConnectionDiagnostics } from "./connection";
import {
  normalizeHubUrl,
  nextStep,
  tlsExpectation,
  wizardSummary,
  type WizardState,
} from "./setupWizardPure";

const WIZARD_DONE_KEY = "aihub.setupWizardCompleted";

export async function maybeOfferSetupWizard(
  context: vscode.ExtensionContext,
  opts?: { force?: boolean }
): Promise<void> {
  const done = context.globalState.get<boolean>(WIZARD_DONE_KEY);
  if (!opts?.force && (done || token())) return;
  const pick = await vscode.window.showInformationMessage(
    "AI Hub: connect to your self-hosted Platform?",
    "Start setup",
    "Later"
  );
  if (pick !== "Start setup") return;
  await runSetupWizard(context);
}

export async function runSetupWizard(context: vscode.ExtensionContext): Promise<WizardState> {
  const state: WizardState = {
    step: "url",
    apiUrl: cfg().get<string>("apiUrl") || "",
    tlsOk: null,
    authenticated: Boolean(token()),
    workspaceSelected: Boolean(vscode.workspace.workspaceFolders?.length),
    errors: [],
  };

  // URL
  const urlRaw = await vscode.window.showInputBox({
    title: "AI Hub setup — Hub URL",
    prompt: "Platform base URL (e.g. https://hub.example.com or http://localhost:8000)",
    value: state.apiUrl || "http://localhost:8000",
    ignoreFocusOut: true,
    validateInput: (v) => {
      const n = normalizeHubUrl(v);
      return n.ok ? null : n.error;
    },
  });
  if (!urlRaw) {
    state.errors.push("cancelled_at_url");
    return state;
  }
  const norm = normalizeHubUrl(urlRaw);
  if (!norm.ok) {
    state.errors.push(norm.error);
    return state;
  }
  state.apiUrl = norm.url;
  await cfg().update("apiUrl", state.apiUrl, vscode.ConfigurationTarget.Global);

  const tls = tlsExpectation(state.apiUrl);
  if (tls.warnInsecure) {
    const cont = await vscode.window.showWarningMessage(
      "Hub URL is HTTP (not TLS). Use only on trusted networks.",
      { modal: true },
      "Continue",
      "Cancel"
    );
    if (cont !== "Continue") {
      state.errors.push("cancelled_insecure");
      return state;
    }
  }

  // TLS / reachability probe
  state.step = "tls";
  const diag = await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: "AI Hub: probing Hub…" },
    () => runConnectionDiagnostics()
  );
  state.tlsOk = diag.ok || Boolean(diag.livez === "ok");
  state.productVersion = diag.apiProductVersion || diag.deploymentVersion;
  if (!state.tlsOk) {
    state.errors.push(...diag.errors);
    void vscode.window.showErrorMessage(
      `AI Hub: cannot reach Hub — ${diag.errors[0] || "see Output “AI Hub”"}`
    );
    void vscode.commands.executeCommand("aihub.connectionDiagnostics");
    return state;
  }
  if (diag.warnings.length) {
    void vscode.window.showWarningMessage(`AI Hub: ${diag.warnings[0]}`);
  }

  // Auth
  state.step = "auth";
  if (!token()) {
    const method = await vscode.window.showQuickPick(
      [
        { label: "Email + password", id: "password" },
        { label: "Import access + refresh tokens", id: "import" },
        { label: "Skip for now", id: "skip" },
      ],
      { title: "AI Hub setup — sign in", ignoreFocusOut: true }
    );
    if (!method || method.id === "skip") {
      state.errors.push("auth_skipped");
    } else if (method.id === "password") {
      const email = await vscode.window.showInputBox({
        prompt: "Hub email",
        ignoreFocusOut: true,
      });
      const password = email
        ? await vscode.window.showInputBox({
            prompt: "Hub password",
            password: true,
            ignoreFocusOut: true,
          })
        : undefined;
      if (email && password) {
        try {
          await loginWithPassword(email.trim(), password);
          state.authenticated = true;
        } catch (e) {
          state.errors.push(e instanceof Error ? e.message : String(e));
          void vscode.window.showErrorMessage(`AI Hub login failed: ${state.errors.at(-1)}`);
        }
      }
    } else {
      const access = await vscode.window.showInputBox({
        prompt: "Access token",
        ignoreFocusOut: true,
      });
      const refresh = access
        ? await vscode.window.showInputBox({ prompt: "Refresh token", ignoreFocusOut: true })
        : undefined;
      if (access && refresh) {
        try {
          await importTokenPair(access.trim(), refresh.trim());
          state.authenticated = true;
        } catch (e) {
          state.errors.push(e instanceof Error ? e.message : String(e));
        }
      }
    }
  } else {
    state.authenticated = true;
  }

  // Capabilities (authenticated) — gate UI actions by feature status
  state.step = "capabilities";
  if (state.authenticated) {
    try {
      const caps = await api("GET", "/api/v1/product/capabilities");
      if (caps?.version) state.productVersion = String(caps.version);
      const { capabilitiesGateSummary } = await import("./capabilitiesGatePure");
      const gate = capabilitiesGateSummary(caps?.features);
      const outputCaps = vscode.window.createOutputChannel("AI Hub");
      outputCaps.appendLine("=== Capabilities gate ===");
      outputCaps.appendLine(gate);
      if (caps?.contract?.api_major && String(caps.contract.api_major) !== "v1") {
        state.errors.push(`API major incompatible: ${caps.contract.api_major}`);
      }
    } catch (e) {
      state.errors.push(
        `capabilities: ${e instanceof Error ? e.message : String(e)} — check API compatibility`
      );
    }
  }

  // Workspace
  state.step = "workspace";
  if (!vscode.workspace.workspaceFolders?.length) {
    const open = await vscode.window.showInformationMessage(
      "Open a folder as the Hub project workspace?",
      "Open Folder",
      "Skip"
    );
    if (open === "Open Folder") {
      await vscode.commands.executeCommand("vscode.openFolder");
    }
  } else {
    state.workspaceSelected = true;
    const attach = await vscode.window.showInformationMessage(
      "Attach this folder to Hub as a local project?",
      "Attach",
      "Skip"
    );
    if (attach === "Attach") {
      await vscode.commands.executeCommand("aihub.attachWorkspace");
    }
  }

  state.step = nextStep(state);
  if (state.authenticated && state.tlsOk) {
    await context.globalState.update(WIZARD_DONE_KEY, true);
  }

  const summary = wizardSummary(state);
  const output = vscode.window.createOutputChannel("AI Hub");
  output.appendLine("=== Setup wizard ===");
  output.appendLine(summary);
  void vscode.window.showInformationMessage(
    state.step === "done" || (state.authenticated && state.tlsOk)
      ? "AI Hub setup finished — open Chat from the AI Hub activity bar."
      : "AI Hub setup incomplete — use “AI Hub: Setup Wizard” or Connection Diagnostics."
  );
  return state;
}
