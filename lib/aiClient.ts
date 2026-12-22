/** Asks the AI routes from the browser. Null always means "use the offline engine". */
import type { z } from "zod";
import {
  chatResponseSchema, judgeResponseSchema, type ChatRequest, type JudgeRequest,
} from "./aiContract";
import type { ChatReply, Judgement } from "./offline";

/** A little longer than the server allows itself. */
const TIMEOUT_MS = 17_000;
/**
 * After a failure, stay offline for a while rather than make every message wait.
 * The rest doubles each time it fails again, and resets once the AI answers.
 */
const FIRST_REST_MS = 30_000;
const LONGEST_REST_MS = 240_000;

let rest = FIRST_REST_MS;
let restUntil = 0;

/** True while messages would go straight to the offline engine. */
export const aiIsResting = () => Date.now() < restUntil;

async function post<T>(
  url: string,
  body: unknown,
  schema: z.ZodType<{ source: "ai"; answer: T } | { source: "offline" }>,
): Promise<T | null> {
  if (aiIsResting()) return null;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const result = schema.parse(await response.json());
    if (result.source === "ai") {
      rest = FIRST_REST_MS;
      return result.answer;
    }
  } catch {
    // No network, a timeout or a bad answer: all handled the same way.
  }
  restUntil = Date.now() + rest;
  rest = Math.min(rest * 2, LONGEST_REST_MS);
  return null;
}

export const askChat = (request: ChatRequest): Promise<ChatReply | null> =>
  post("/api/chat", request, chatResponseSchema);

export const askJudge = (request: JudgeRequest): Promise<Judgement | null> =>
  post("/api/judge", request, judgeResponseSchema);
