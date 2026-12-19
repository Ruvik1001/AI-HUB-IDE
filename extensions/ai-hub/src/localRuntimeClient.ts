/**
 * HTTP client for Local Inference Runtime (loopback).
 * Extension Host never loads models — only calls Runtime API.
 */

import * as fs from "fs";
import {
  defaultRuntimeBaseUrl,
  defaultSecretFilePath,
  normalizeRuntimeUrl,
} from "./localRuntimePathsPure";

export type FetchLike = (
  input: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  }
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
}>;

export type LocalRuntimeClientOptions = {
  baseUrl?: string;
  secretFilePath?: string;
  fetchImpl?: FetchLike;
  timeoutMs?: number;
};

export class LocalRuntimeClient {
  private baseUrl: string;
  private secretFilePath: string;
  private fetchImpl: FetchLike;
  private timeoutMs: number;
  accessToken: string | null = null;
  private tokenExpiresAt = 0;

  constructor(opts: LocalRuntimeClientOptions = {}) {
    const norm = normalizeRuntimeUrl(opts.baseUrl || defaultRuntimeBaseUrl());
    this.baseUrl = norm.ok ? norm.url : defaultRuntimeBaseUrl();
    this.secretFilePath = opts.secretFilePath || defaultSecretFilePath();
    this.fetchImpl = opts.fetchImpl || (globalThis.fetch as FetchLike);
    this.timeoutMs = opts.timeoutMs ?? 8000;
  }

  get url(): string {
    return this.baseUrl;
  }

  setBaseUrl(raw: string): { ok: true } | { ok: false; error: string } {
    const n = normalizeRuntimeUrl(raw);
    if (!n.ok) return n;
    this.baseUrl = n.url;
    this.accessToken = null;
    return { ok: true };
  }

  /** Read bootstrap secret from Runtime data dir — never invent. */
  readBootstrapSecret(): string | null {
    try {
      if (!fs.existsSync(this.secretFilePath)) return null;
      const s = fs.readFileSync(this.secretFilePath, "utf8").trim();
      return s.length >= 16 ? s : null;
    } catch {
      return null;
    }
  }

  clearToken(): void {
    this.accessToken = null;
    this.tokenExpiresAt = 0;
  }

  async health(): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; error: string }> {
    return this.getPublic("/health");
  }

  async version(): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; error: string }> {
    return this.getPublic("/v1/version");
  }

  async ensureAuth(): Promise<{ ok: true } | { ok: false; error: string }> {
    if (this.accessToken && Date.now() / 1000 < this.tokenExpiresAt - 30) {
      return { ok: true };
    }
    const secret = this.readBootstrapSecret();
    if (!secret) return { ok: false, error: "bootstrap_secret_missing" };
    const res = await this.request("POST", "/v1/auth/token", {
      body: { scope: "inference", origin: "vscode-extension" },
      bootstrap: secret,
      auth: false,
    });
    if (!res.ok) return { ok: false, error: res.error };
    const body = res.body as Record<string, unknown>;
    const tok = typeof body.access_token === "string" ? body.access_token : null;
    if (!tok) return { ok: false, error: "token_missing" };
    this.accessToken = tok;
    this.tokenExpiresAt =
      typeof body.expires_at === "number" ? body.expires_at : Date.now() / 1000 + 800;
    return { ok: true };
  }

  async hardwareSnapshot(): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.getAuth("/v1/hardware/snapshot");
  }

  async models(): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.getAuth("/v1/models");
  }

  async catalog(): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.getAuth("/v1/models/catalog");
  }

  async storage(): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.getAuth("/v1/storage");
  }

  async scheduleStatus(): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.getAuth("/v1/schedule/status");
  }

  async scheduleSelect(body: Record<string, unknown>): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.postAuth("/v1/schedule/select", body);
  }

  async setPolicy(body: Record<string, unknown>): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.postAuth("/v1/schedule/policy", body);
  }

  async installModel(body: {
    model_id: string;
    confirm_install: boolean;
    confirm_license: boolean;
  }): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    if (!body.confirm_install) return { ok: false, error: "confirm_install_required" };
    return this.postAuth("/v1/models/install", body);
  }

  async importUserModel(body: Record<string, unknown>): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    if (!body.confirm_install) return { ok: false, error: "confirm_install_required" };
    return this.postAuth("/v1/models/user", body);
  }

  async deleteModel(modelId: string): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.request("DELETE", `/v1/models/${encodeURIComponent(modelId)}`, { auth: true });
  }

  async clearCache(): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.postAuth("/v1/storage/cache/clear", {});
  }

  async cancelInstall(jobId: string): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    return this.postAuth(`/v1/models/install/${encodeURIComponent(jobId)}/cancel`, {});
  }

  async chatCompletions(body: {
    model?: string;
    messages: Array<{ role: string; content: string }>;
  }): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; error: string }> {
    return this.postAuth("/v1/chat/completions", {
      model: body.model || null,
      messages: body.messages,
      stream: false,
    });
  }

  async loadModel(modelId: string): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
    const id = modelId.trim();
    if (!id) return { ok: false, error: "model_id_required" };
    return this.postAuth(`/v1/models/${id}/load`, {});
  }

  private async getPublic(path: string) {
    return this.request("GET", path, { auth: false });
  }

  private async getAuth(path: string) {
    const a = await this.ensureAuth();
    if (!a.ok) return a;
    return this.request("GET", path, { auth: true });
  }

  private async postAuth(path: string, body: Record<string, unknown>) {
    const a = await this.ensureAuth();
    if (!a.ok) return a;
    return this.request("POST", path, { auth: true, body });
  }

  private async request(
    method: string,
    path: string,
    opts: {
      auth?: boolean;
      body?: Record<string, unknown>;
      bootstrap?: string;
    }
  ): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; error: string }> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
    try {
      const headers: Record<string, string> = {
        Accept: "application/json",
        "X-AIHUB-Client": "vscode-extension",
        Origin: "vscode-webview://ai-hub-local-ai",
      };
      if (opts.body) headers["Content-Type"] = "application/json";
      if (opts.bootstrap) headers["X-AIHUB-Bootstrap"] = opts.bootstrap;
      if (opts.auth && this.accessToken) {
        headers.Authorization = `Bearer ${this.accessToken}`;
      }
      const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: ctrl.signal,
      });
      const text = await res.text();
      let parsed: unknown = {};
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          return { ok: false, error: `invalid_json_status_${res.status}` };
        }
      }
      if (!res.ok) {
        const errObj = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
        const err =
          typeof errObj.error === "string"
            ? errObj.error
            : typeof errObj.detail === "string"
              ? errObj.detail
              : `http_${res.status}`;
        if (res.status === 401) this.clearToken();
        return { ok: false, error: err };
      }
      return {
        ok: true,
        body: (parsed && typeof parsed === "object" ? parsed : {}) as Record<string, unknown>,
      };
    } catch (e) {
      const name = e instanceof Error ? e.name : "Error";
      const msg = e instanceof Error ? e.message : String(e);
      if (name === "AbortError") return { ok: false, error: "timeout" };
      return { ok: false, error: msg || "network_error" };
    } finally {
      clearTimeout(timer);
    }
  }
}

/** Parse catalog list from Runtime response without inventing entries. */
export function parseCatalogEntries(body: unknown): Array<Record<string, unknown>> {
  if (!body || typeof body !== "object") return [];
  const o = body as Record<string, unknown>;
  const list = o.models || o.catalog || o.data || o.items;
  if (!Array.isArray(list)) return [];
  return list.filter((x) => x && typeof x === "object") as Array<Record<string, unknown>>;
}
