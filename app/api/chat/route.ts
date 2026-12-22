import { chatRequestSchema } from "@/lib/aiContract";
import { LEVELS } from "@/lib/levels";
import { aiChat } from "@/lib/server/chat";
import { rateLimit } from "@/lib/server/rateLimit";

export const maxDuration = 20;
/** Past this, the player is better off with the offline engine. */
const DEADLINE_MS = 14_000;

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;

  const body = chatRequestSchema.safeParse(await request.json().catch(() => null));
  const level = body.success ? LEVELS[body.data.level] : undefined;
  if (!body.success || !level || body.data.day > level.days) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const answer = await aiChat(body.data, level, AbortSignal.timeout(DEADLINE_MS));
  return Response.json(answer ? { source: "ai", answer } : { source: "offline" });
}
