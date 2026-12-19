/** Client wait vs monitor helpers for Hub durable jobs. */
import { api, apiUrl, token } from "./api";

export async function waitForTask(taskId: string, timeoutSec = 30): Promise<Record<string, unknown>> {
  return api("POST", `/api/v1/tasks/${encodeURIComponent(taskId)}/wait?timeout=${timeoutSec}`);
}

/** Monitor: return job_id immediately, plus the first SSE status snapshot. */
export async function monitorTask(taskId: string): Promise<Record<string, unknown>> {
  const access = token();
  const res = await fetch(
    `${apiUrl()}/api/v1/tasks/${encodeURIComponent(taskId)}/events?timeout=5`,
    {
      headers: {
        Authorization: access ? `Bearer ${access}` : "",
        Accept: "text/event-stream",
      },
    }
  );
  if (!res.ok) {
    throw new Error(`monitor failed: ${res.status}`);
  }
  const text = await res.text();
  const statusLine = text
    .split("\n")
    .find((line) => line.startsWith("data: ") && line.includes("\"id\""));
  let snapshot: Record<string, unknown> = {};
  if (statusLine) {
    try {
      snapshot = JSON.parse(statusLine.slice(6)) as Record<string, unknown>;
    } catch {
      snapshot = {};
    }
  }
  return {
    job_id: taskId,
    mode: "monitor",
    ...snapshot,
  };
}
