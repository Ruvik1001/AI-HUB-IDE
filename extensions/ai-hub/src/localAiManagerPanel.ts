/**
 * Local AI Manager webview — talks to Local Runtime over loopback HTTP.
 * Does not run inference in the Extension Host.
 */
import * as vscode from "vscode";
import { LocalRuntimeClient, parseCatalogEntries } from "./localRuntimeClient";
import {
  factsFromHardwarePayload,
  POLICY_DESCRIPTIONS,
  recommendModels,
  type CatalogModel,
  type SelectionPolicyId,
} from "./localAiRecommendPure";
import { NotifyGate, deriveNotifications } from "./localAiNotifyPure";
import {
  applyHealth,
  emptyDashboard,
  mergeHardware,
  ramChangedMaterially,
  type DashboardState,
} from "./localAiStatePure";
import { defaultRuntimeBaseUrl, normalizeRuntimeUrl } from "./localRuntimePathsPure";
import { ensureRuntimeStarted } from "./localRuntimeStart";

const VIEW_TYPE = "aihub.localAiManager";

export class LocalAiManagerPanel {
  static current: LocalAiManagerPanel | undefined;
  private readonly panel: vscode.WebviewPanel;
  private readonly client: LocalRuntimeClient;
  private state: DashboardState = emptyDashboard();
  private notify = new NotifyGate();
  private pollTimer: ReturnType<typeof setInterval> | undefined;
  private disposed = false;
  private prevOnline = false;
  private prevModel: string | null = null;
  private prevAvailRam: number | null = null;

  private constructor(
    panel: vscode.WebviewPanel,
    private readonly context: vscode.ExtensionContext,
    private readonly output: vscode.OutputChannel
  ) {
    this.panel = panel;
    const cfgUrl =
      vscode.workspace.getConfiguration("aihub").get<string>("localRuntimeUrl") ||
      defaultRuntimeBaseUrl();
    this.client = new LocalRuntimeClient({ baseUrl: cfgUrl, timeoutMs: 10_000 });
    panel.webview.html = this.html(panel.webview);
    panel.webview.onDidReceiveMessage((m) => void this.onMessage(m), undefined, context.subscriptions);
    panel.onDidDispose(() => this.dispose(), null, context.subscriptions);
    void this.refresh();
    this.pollTimer = setInterval(() => void this.refresh({ quiet: true }), 12_000);
  }

  static show(context: vscode.ExtensionContext, output: vscode.OutputChannel): LocalAiManagerPanel {
    if (LocalAiManagerPanel.current) {
      LocalAiManagerPanel.current.panel.reveal(vscode.ViewColumn.Beside);
      void LocalAiManagerPanel.current.refresh();
      return LocalAiManagerPanel.current;
    }
    const panel = vscode.window.createWebviewPanel(
      VIEW_TYPE,
      "Local AI Manager",
      vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, "media")],
      }
    );
    LocalAiManagerPanel.current = new LocalAiManagerPanel(panel, context, output);
    return LocalAiManagerPanel.current;
  }

  dispose(): void {
    this.disposed = true;
    if (this.pollTimer) clearInterval(this.pollTimer);
    LocalAiManagerPanel.current = undefined;
  }

  private html(webview: vscode.Webview): string {
    const nonce = `${Date.now()}${Math.random().toString(36).slice(2)}`;
    const css = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, "media", "webview", "localAi.css")
    );
    const js = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, "media", "webview", "localAi.js")
    );
    const csp = [
      `default-src 'none'`,
      `img-src ${webview.cspSource} data:`,
      `style-src ${webview.cspSource}`,
      `script-src 'nonce-${nonce}'`,
    ].join("; ");
    const policyOpts = (Object.keys(POLICY_DESCRIPTIONS) as SelectionPolicyId[])
      .map((k) => `<option value="${k}">${k}</option>`)
      .join("");
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${csp}" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Local AI Manager</title>
<link rel="stylesheet" href="${css}" />
</head>
<body>
<div id="app">
  <h1>Local AI Manager</h1>
  <p class="muted">Inference runs in Local Runtime (loopback). Extension Host never loads models.</p>
  <div id="banner" class="banner" hidden></div>
  <div class="row">
    <span id="connBadge" class="badge offline">disconnected</span>
    <span id="connDetail" class="muted"></span>
    <button type="button" id="btnRefresh">Refresh</button>
    <button type="button" class="ghost" id="btnReconnect">Reconnect</button>
    <button type="button" class="ghost" id="btnDiag">Diagnostics</button>
  </div>
  <h2>Dashboard</h2>
  <div class="grid">
    <div class="stat"><div class="label">Runtime</div><div class="value" id="statRuntime">—</div></div>
    <div class="stat"><div class="label">Adapter</div><div class="value" id="statAdapter">—</div></div>
    <div class="stat"><div class="label">RAM avail / total</div><div class="value" id="statRam">—</div></div>
    <div class="stat"><div class="label">VRAM avail / total</div><div class="value" id="statVram">—</div></div>
    <div class="stat"><div class="label">Disk</div><div class="value" id="statDisk">—</div></div>
    <div class="stat"><div class="label">Pressure</div><div class="value" id="statPressure">—</div></div>
    <div class="stat"><div class="label">Loaded</div><div class="value" id="statLoaded">—</div></div>
    <div class="stat"><div class="label">Policy</div><div class="value" id="statPolicy">—</div></div>
    <div class="stat"><div class="label">Cloud fallback</div><div class="value" id="statFallback">—</div></div>
    <div class="stat"><div class="label">Savings</div><div class="value" id="statSavings">—</div></div>
  </div>
  <h2>Mode</h2>
  <div class="row">
    <label for="policy">Selection policy</label>
    <select id="policy">${policyOpts}</select>
  </div>
  <p class="muted" id="policyHelp">Policies control local vs cloud preference. Privacy First never clouds.</p>
  <h2>Recommendations</h2>
  <p class="muted">Recomputed from the latest hardware snapshot (not a static profile).</p>
  <table class="table"><thead><tr>
    <th>Model</th><th>Tier</th><th>RAM</th><th>Disk</th><th>Quality</th><th>License</th><th>Notes</th><th></th>
  </tr></thead><tbody id="recBody"></tbody></table>
  <h2>Installed</h2>
  <table class="table"><thead><tr><th>Id</th><th>Name</th></tr></thead><tbody id="installedBody"></tbody></table>
  <h2>Manage</h2>
  <div class="row">
    <input type="text" id="installModelId" placeholder="catalog model id" aria-label="Model id to install" />
    <button type="button" id="btnInstall">Install (confirm)</button>
    <button type="button" class="ghost" id="btnLoad">Load</button>
    <button type="button" class="ghost" id="btnImport">Import GGUF…</button>
  </div>
  <div class="row">
    <input type="text" id="deleteModelId" placeholder="installed model id" aria-label="Model id to delete" />
    <button type="button" class="ghost" id="btnDelete">Delete</button>
    <button type="button" class="ghost" id="btnClearCache">Clear cache</button>
  </div>
</div>
<script nonce="${nonce}" src="${js}"></script>
</body></html>`;
  }

  private async onMessage(raw: unknown): Promise<void> {
    if (!raw || typeof raw !== "object") return;
    const msg = raw as Record<string, unknown>;
    const type = String(msg.type || "");
    switch (type) {
      case "ready":
      case "refresh":
        await this.refresh();
        break;
      case "reconnect":
        this.client.clearToken();
        await this.refresh();
        break;
      case "diagnostics":
        await this.runDiagnostics();
        break;
      case "setPolicy":
        await this.setPolicy(String(msg.policy || "auto"));
        break;
      case "installModel":
        await this.installModel(String(msg.modelId || ""), msg.confirm === true);
        break;
      case "loadModel":
        await this.loadModel(String(msg.modelId || ""));
        break;
      case "importModel":
        await this.importModel();
        break;
      case "deleteModel":
        await this.deleteModel(String(msg.modelId || ""));
        break;
      case "clearCache":
        await this.clearCache();
        break;
      default:
        break;
    }
  }

  private async refresh(opts?: { quiet?: boolean }): Promise<void> {
    if (this.disposed) return;
    let health = await this.client.health();
    const wasOnline = this.prevOnline;
    if (!health.ok) {
      const started = await ensureRuntimeStarted(this.output);
      if (started.ok) {
        health = await this.client.health();
      }
    }
    if (!health.ok) {
      this.state = applyHealth(this.state, null, health.error);
      this.prevOnline = false;
      this.pushState({
        text: "Local Runtime unreachable — start aihub-local-runtime. Model weights are not in the IDE installer.",
        severity: "warning",
      });
      this.emitNotifies(wasOnline, false);
      return;
    }
    this.state = applyHealth(this.state, health.body);
    const auth = await this.client.ensureAuth();
    if (!auth.ok) {
      this.state = {
        ...this.state,
        connection: "auth_required",
        connectionDetail: auth.error,
      };
      this.pushState({ text: `Auth: ${auth.error}`, severity: "warning" });
      return;
    }

    const hw = await this.client.hardwareSnapshot();
    if (hw.ok) {
      const facts = factsFromHardwarePayload(hw.body);
      if (ramChangedMaterially(this.state.hardware, facts)) {
        this.output.appendLine(
          `[local-ai] RAM change detected seq=${facts.sequence} avail=${facts.availableRamMb}`
        );
      }
      this.prevAvailRam = this.state.hardware.availableRamMb;
      this.state = mergeHardware(this.state, facts);
    }

    const models = await this.client.models();
    if (models.ok) {
      const body = models.body as Record<string, unknown>;
      const installed = Array.isArray(body.installed) ? body.installed : [];
      this.state.installedModels = installed
        .filter((x) => x && typeof x === "object")
        .map((x) => {
          const m = x as Record<string, unknown>;
          return { id: String(m.id || m.model_id || ""), name: m.name ? String(m.name) : undefined };
        })
        .filter((m) => m.id);
      const residency = body.residency;
      if (residency && typeof residency === "object") {
        this.state.residency = residency as Record<string, unknown>;
        const loaded = (residency as { loaded?: unknown }).loaded;
        this.state.loadedModels = Array.isArray(loaded) ? loaded.map(String) : [];
      }
    }

    const sched = await this.client.scheduleStatus();
    if (sched.ok) {
      const b = sched.body as Record<string, unknown>;
      const pol = typeof b.policy === "string" ? (b.policy as SelectionPolicyId) : null;
      this.state.schedulePolicy = pol;
      const res = b.residency;
      if (res && typeof res === "object") {
        this.state.residency = res as Record<string, unknown>;
        const loaded = (res as { loaded?: unknown }).loaded;
        if (Array.isArray(loaded)) this.state.loadedModels = loaded.map(String);
      }
    }

    const cat = await this.client.catalog();
    let catalogModels: CatalogModel[] = [];
    if (cat.ok) {
      const entries = parseCatalogEntries(cat.body);
      this.state.catalogCount = entries.length;
      catalogModels = entries.map((e) => ({
        id: String(e.id || ""),
        name: String(e.name || e.id || ""),
        sizeBytes: typeof e.size_bytes === "number" ? e.size_bytes : null,
        ramMbEstimate: typeof e.ram_mb_estimate === "number" ? e.ram_mb_estimate : null,
        vramMbEstimate: typeof e.vram_mb_estimate === "number" ? e.vram_mb_estimate : null,
        contextWindow: typeof e.context_window === "number" ? e.context_window : null,
        qualityByTask:
          e.quality_by_task && typeof e.quality_by_task === "object"
            ? (e.quality_by_task as Record<string, number>)
            : {},
        capabilities:
          e.capabilities && typeof e.capabilities === "object"
            ? (e.capabilities as Record<string, boolean>)
            : {},
        license: e.license != null ? String(e.license) : null,
        supportedRuntimes: Array.isArray(e.supported_runtimes)
          ? e.supported_runtimes.map(String)
          : [],
        quantization: e.quantization != null ? String(e.quantization) : null,
        weightFormat: e.weight_format != null ? String(e.weight_format) : null,
      }));
      this.state.recommendations = recommendModels(this.state.hardware, catalogModels, {
        policy: this.state.schedulePolicy || "auto",
        activeAdapter: this.state.adapter || undefined,
      });
    }

    const select = await this.client.scheduleSelect({
      task_type: "general_reasoning",
      context_tokens: 4096,
      policy: this.state.schedulePolicy || undefined,
    });
    let cloudSuggested = false;
    if (select.ok) {
      const decision = (select.body as { decision?: Record<string, unknown> }).decision;
      if (decision) {
        this.prevModel = this.state.selectedModelId;
        this.state.selectedModelId =
          typeof decision.selected_model_id === "string" ? decision.selected_model_id : null;
        this.state.cloudFallbackAllowed =
          typeof decision.cloud_fallback_allowed === "boolean"
            ? decision.cloud_fallback_allowed
            : null;
        cloudSuggested = decision.cloud_fallback_suggested === true;
      }
    }

    const storage = await this.client.storage();
    if (storage.ok) this.state.storage = storage.body as Record<string, unknown>;

    // Never invent dollar savings — only note when Runtime provides factual fields
    this.state.estimatedSavingsNote = null;

    this.prevOnline = this.state.connection === "online";
    this.pushState(opts?.quiet ? undefined : undefined);
    this.emitNotifies(wasOnline, this.prevOnline, cloudSuggested);
  }

  private emitNotifies(wasOnline: boolean, isOnline: boolean, cloudSuggested = false): void {
    const top = this.state.recommendations.find((r) => r.tier === "recommended");
    const events = deriveNotifications({
      wasOnline,
      isOnline,
      pressure: this.state.hardware.pressure,
      availableRamMb: this.state.hardware.availableRamMb,
      previousAvailableRamMb: this.prevAvailRam,
      selectedModelId: this.state.selectedModelId,
      previousModelId: this.prevModel,
      cloudFallbackSuggested: cloudSuggested,
      cloudFallbackAllowed: this.state.cloudFallbackAllowed,
      topRecommendedId: top?.modelId ?? null,
      runtimeNeedsUpdate: false,
    });
    for (const e of events) {
      const allowed = this.notify.tryEmit(e.kind, e.message, e.severity);
      if (!allowed) continue;
      if (e.severity === "error") {
        void vscode.window.showErrorMessage(`Local AI: ${e.message}`);
      } else if (e.severity === "warning") {
        void vscode.window.showWarningMessage(`Local AI: ${e.message}`);
      } else if (e.kind === "recommended_model" || e.kind === "runtime_reconnected") {
        // Soft — status bar / banner only via webview
        this.pushState({ text: e.message, severity: e.severity });
      }
    }
  }

  private pushState(banner?: { text: string; severity: string }): void {
    void this.panel.webview.postMessage({
      type: "state",
      state: { ...this.state, banner: banner || null },
    });
  }

  private async setPolicy(policy: string): Promise<void> {
    const res = await this.client.setPolicy({ policy });
    if (!res.ok) {
      void vscode.window.showErrorMessage(`Set policy failed: ${res.error}`);
      return;
    }
    this.state.schedulePolicy = policy as SelectionPolicyId;
    await this.refresh();
  }

  private async installModel(modelId: string, confirm: boolean): Promise<void> {
    if (!modelId) return;
    if (!confirm) {
      void vscode.window.showWarningMessage("Install requires explicit confirmation.");
      return;
    }
    const ok = await vscode.window.showWarningMessage(
      `Download/install model "${modelId}" via Local Runtime? Large downloads need your consent.`,
      { modal: true },
      "Install"
    );
    if (ok !== "Install") return;
    const res = await this.client.installModel({
      model_id: modelId,
      confirm_install: true,
      confirm_license: true,
    });
    if (!res.ok) {
      void vscode.window.showErrorMessage(`Install failed: ${res.error}`);
      return;
    }
    void vscode.window.showInformationMessage(`Install started for ${modelId}`);
    await this.refresh();
  }

  private async loadModel(modelId: string): Promise<void> {
    if (!modelId) return;
    const res = await this.client.loadModel(modelId);
    if (!res.ok) {
      void vscode.window.showErrorMessage(`Load failed: ${res.error}`);
      return;
    }
    void vscode.window.showInformationMessage(`Loaded ${modelId} in Local Runtime`);
    await this.refresh();
  }

  private async importModel(): Promise<void> {
    const uris = await vscode.window.showOpenDialog({
      canSelectMany: false,
      filters: { GGUF: ["gguf"] },
      title: "Import local GGUF model",
    });
    if (!uris?.[0]) return;
    const fsPath = uris[0].fsPath;
    const modelId = await vscode.window.showInputBox({
      prompt: "Model id",
      value: "user/imported",
    });
    if (!modelId) return;
    const confirm = await vscode.window.showWarningMessage(
      `Import ${fsPath} as ${modelId}?`,
      { modal: true },
      "Import"
    );
    if (confirm !== "Import") return;
    const res = await this.client.importUserModel({
      path: fsPath,
      model_id: modelId,
      confirm_install: true,
      confirm_license: true,
    });
    if (!res.ok) {
      void vscode.window.showErrorMessage(`Import failed: ${res.error}`);
      return;
    }
    await this.refresh();
  }

  private async deleteModel(modelId: string): Promise<void> {
    if (!modelId) return;
    const confirm = await vscode.window.showWarningMessage(
      `Delete installed model ${modelId}?`,
      { modal: true },
      "Delete"
    );
    if (confirm !== "Delete") return;
    const res = await this.client.deleteModel(modelId);
    if (!res.ok) {
      void vscode.window.showErrorMessage(`Delete failed: ${res.error}`);
      return;
    }
    await this.refresh();
  }

  private async clearCache(): Promise<void> {
    const res = await this.client.clearCache();
    if (!res.ok) {
      void vscode.window.showErrorMessage(`Clear cache failed: ${res.error}`);
      return;
    }
    void vscode.window.showInformationMessage("Runtime cache clear requested");
  }

  private async runDiagnostics(): Promise<void> {
    const lines: string[] = [];
    lines.push(`Runtime URL: ${this.client.url}`);
    const n = normalizeRuntimeUrl(this.client.url);
    lines.push(`URL normalize: ${n.ok ? "ok" : n.error}`);
    const h = await this.client.health();
    lines.push(`Health: ${h.ok ? JSON.stringify(h.body) : h.error}`);
    const v = await this.client.version();
    lines.push(`Version: ${v.ok ? JSON.stringify(v.body) : v.error}`);
    const secret = this.client.readBootstrapSecret();
    lines.push(`Bootstrap secret file: ${secret ? "present" : "missing"}`);
    this.output.appendLine(lines.join("\n"));
    this.output.show(true);
    void vscode.window.showInformationMessage("Local AI diagnostics written to AI Hub output");
  }
}

export function registerLocalAiManager(
  context: vscode.ExtensionContext,
  output: vscode.OutputChannel
): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("aihub.localAiManager", () => {
      LocalAiManagerPanel.show(context, output);
    })
  );
}
