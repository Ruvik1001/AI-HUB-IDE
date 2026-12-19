/** Parse Local Runtime chat completion bodies without touching the editor host. */

export function replyFromRuntimeBody(body: Record<string, unknown>): string {
  const choices = body.choices;
  if (Array.isArray(choices) && choices[0] && typeof choices[0] === "object") {
    const message = (choices[0] as { message?: { content?: unknown } }).message;
    if (message && typeof message.content === "string") return message.content;
  }
  if (typeof body.content === "string") return body.content;
  return "";
}
