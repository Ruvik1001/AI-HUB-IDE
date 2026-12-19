import assert from "node:assert/strict";
import test from "node:test";
import { replyFromRuntimeBody } from "../src/localChatPure";

test("reads OpenAI-compatible local runtime reply", () => {
  assert.equal(
    replyFromRuntimeBody({
      choices: [{ message: { content: "local hello" } }],
    }),
    "local hello"
  );
  assert.equal(replyFromRuntimeBody({ content: "fallback" }), "fallback");
  assert.equal(replyFromRuntimeBody({}), "");
});
