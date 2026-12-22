import "server-only";
import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";

export interface Prompt {
  system: string;
  /** Alternating turns, ending with the player's. */
  turns: { from: "player" | "target"; text: string }[];
}

/** A model that did not answer. `retry` says whether asking again could help. */
class ModelError extends Error {
  constructor(
    message: string,
    readonly retry: boolean,
  ) {
    super(message);
  }
}

const ATTEMPT_MS = 8000;
const PAUSE_BEFORE_RETRY_MS = 300;

const limit = (deadline: AbortSignal) => AbortSignal.any([deadline, AbortSignal.timeout(ATTEMPT_MS)]);

/** Rate limits and bad keys will not fix themselves in a second. Overloads might. */
const worthRetrying = (status: number) => status >= 500;

type Ask = (prompt: Prompt, schema: z.ZodType, deadline: AbortSignal) => Promise<string>;

function gemini(apiKey: string, model: string): Ask {
  const client = new GoogleGenAI({
    apiKey,
    // The "-latest" model names only exist in v1beta. Retries are handled below,
    // because the SDK's own can take over a minute.
    httpOptions: { apiVersion: "v1beta", retryOptions: { attempts: 1 } },
  });
  // Quick thinking keeps the chat snappy, but not every model accepts the setting.
  let thinkingConfig: { thinkingLevel: ThinkingLevel } | undefined = { thinkingLevel: ThinkingLevel.LOW };

  return async (prompt, schema, deadline) => {
    try {
      const response = await client.models.generateContent({
        model,
        contents: prompt.turns.map(({ from, text }) => ({
          role: from === "player" ? "user" : "model",
          parts: [{ text }],
        })),
        config: {
          systemInstruction: prompt.system,
          responseMimeType: "application/json",
          responseJsonSchema: z.toJSONSchema(schema),
          thinkingConfig,
          abortSignal: limit(deadline),
        },
      });
      return response.text ?? "";
    } catch (error) {
      // Silence costs the whole attempt. The next model, or the offline engine, is quicker.
      if (!(error instanceof ApiError)) throw new ModelError("no answer in time", false);
      if (error.status === 400 && thinkingConfig) {
        thinkingConfig = undefined;
        throw new ModelError("status 400, retrying without a thinking level", true);
      }
      throw new ModelError(`status ${error.status}`, worthRetrying(error.status));
    }
  };
}

function groq(apiKey: string, model: string): Ask {
  // Strict schemas and quick thinking are the best fit, but not every model has them.
  let strict = true;

  return async (prompt, schema, deadline) => {
    const jsonSchema = z.toJSONSchema(schema);
    const system = strict
      ? prompt.system
      : `${prompt.system}\n\nAnswer with one JSON object that fits this schema:\n${JSON.stringify(jsonSchema)}`;
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        ...(strict
          ? {
              response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema: jsonSchema } },
              reasoning_effort: "low",
            }
          : { response_format: { type: "json_object" } }),
        messages: [
          { role: "system", content: system },
          ...prompt.turns.map(({ from, text }) => ({
            role: from === "player" ? "user" : "assistant",
            content: text,
          })),
        ],
      }),
      signal: limit(deadline),
    }).catch(() => {
      throw new ModelError("no answer in time", false);
    });
    if (response.status === 400 && strict) {
      strict = false;
      throw new ModelError("status 400, retrying without a strict schema", true);
    }
    if (!response.ok) throw new ModelError(`status ${response.status}`, worthRetrying(response.status));
    const body = await response.json().catch(() => null);
    return body?.choices?.[0]?.message?.content ?? "";
  };
}

/** Every configured model, in the order to try them. */
const models: { name: string; ask: Ask }[] = [];
const { GEMINI_API_KEY, GEMINI_MODEL, GROQ_API_KEY, GROQ_MODEL } = process.env;
if (GROQ_API_KEY && GROQ_MODEL) models.push({ name: "groq", ask: groq(GROQ_API_KEY, GROQ_MODEL) });
if (GEMINI_API_KEY && GEMINI_MODEL) models.push({ name: "gemini", ask: gemini(GEMINI_API_KEY, GEMINI_MODEL) });

function parse<T>(raw: string, schema: z.ZodType<T>): T | null {
  try {
    return schema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}

/** Asks each model in turn for JSON that fits the schema. Null when none manages it. */
export async function askForJson<T>(
  prompt: Prompt,
  schema: z.ZodType<T>,
  deadline: AbortSignal,
): Promise<T | null> {
  for (const [i, { name, ask }] of models.entries()) {
    // The first choice gets a second chance. A backup gets one, to keep the wait short.
    const attempts = i === 0 ? 2 : 1;
    for (let attempt = 1; attempt <= attempts && !deadline.aborted; attempt++) {
      let retry = true;
      try {
        const answer = parse(await ask(prompt, schema, deadline), schema);
        if (answer) return answer;
        console.warn(`[ai] ${name} attempt ${attempt}: malformed answer`);
      } catch (error) {
        if (!(error instanceof ModelError)) throw error;
        // Never log the prompt, the player's words or the raw error.
        console.warn(`[ai] ${name} attempt ${attempt}: ${error.message}`);
        retry = error.retry;
      }
      if (!retry) break;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, PAUSE_BEFORE_RETRY_MS));
    }
  }
  return null;
}
