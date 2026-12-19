/**
 * Optional local prompt translation. Fail open if Runtime/model is unavailable.
 * Never send secrets/files to the translator — only the user prompt text.
 */
import * as vscode from "vscode";
import { LocalRuntimeClient } from "./localRuntimeClient";
import { shouldTranslate, translationSavings } from "./promptTranslatePure";

async function localComplete(
  client: LocalRuntimeClient,
  system: string,
  text: string
): Promise<string | null> {
  const res = await fetch(`${client.url}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${client.accessToken || ""}`,
    },
    body: JSON.stringify({
      messages: [
        { role: "system", content: system },
        { role: "user", content: text.slice(0, 8000) },
      ],
    }),
  });
  if (!res.ok) return null;
  const body = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const out = String(body.choices?.[0]?.message?.content || "").trim();
  return out || null;
}

export async function maybeTranslateReply(
  reply: string,
  output?: vscode.OutputChannel
): Promise<string> {
  const enabled = vscode.workspace.getConfiguration("aihub").get<boolean>("translatePrompts") === true;
  if (!enabled || !reply.trim()) return reply;
  const client = new LocalRuntimeClient({ timeoutMs: 12_000 });
  const health = await client.health();
  if (!health.ok) {
    output?.appendLine(`[translate-reply] fail-open: runtime ${health.error}`);
    return reply;
  }
  const auth = await client.ensureAuth();
  if (!auth.ok) {
    output?.appendLine(`[translate-reply] fail-open: auth ${auth.error}`);
    return reply;
  }
  try {
    const translated = await localComplete(
      client,
      "Translate the user text into the language of the original user request (typically Russian). Return only the translation. Do not add commentary.",
      reply
    );
    return translated || reply;
  } catch (err) {
    output?.appendLine(
      `[translate-reply] fail-open: ${err instanceof Error ? err.message : String(err)}`
    );
    return reply;
  }
}

export async function maybeTranslatePrompt(
  text: string,
  output?: vscode.OutputChannel
): Promise<{ text: string; translated: boolean; metrics?: ReturnType<typeof translationSavings> }> {
  const enabled = vscode.workspace.getConfiguration("aihub").get<boolean>("translatePrompts") === true;
  if (!shouldTranslate({ enabled, text })) {
    return { text, translated: false };
  }
  const client = new LocalRuntimeClient({ timeoutMs: 12_000 });
  const health = await client.health();
  if (!health.ok) {
    output?.appendLine(`[translate] fail-open: runtime ${health.error}`);
    return { text, translated: false };
  }
  const auth = await client.ensureAuth();
  if (!auth.ok) {
    output?.appendLine(`[translate] fail-open: auth ${auth.error}`);
    return { text, translated: false };
  }
  try {
    const translated = await localComplete(
      client,
      "Translate the user text to English. Return only the translation. Do not add commentary.",
      text
    );
    if (!translated) {
      output?.appendLine("[translate] fail-open: empty translation");
      return { text, translated: false };
    }
    const metrics = translationSavings(text, translated);
    output?.appendLine(
      `[translate] tokens_before=${metrics.tokens_before} tokens_after=${metrics.tokens_after} saved=${metrics.saved}`
    );
    return { text: translated, translated: true, metrics };
  } catch (err) {
    output?.appendLine(`[translate] fail-open: ${err instanceof Error ? err.message : String(err)}`);
    return { text, translated: false };
  }
}
