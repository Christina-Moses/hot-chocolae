import { judgeRequestSchema } from "@/lib/aiContract";
import { LEVELS } from "@/lib/levels";
import { aiJudge } from "@/lib/server/judge";
import { rateLimit } from "@/lib/server/rateLimit";

export const maxDuration = 20;
const DEADLINE_MS = 14_000;

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;

  const body = judgeRequestSchema.safeParse(await request.json().catch(() => null));
  const level = body.success ? LEVELS[body.data.level] : undefined;
  const gift = body.success ? level?.gifts.find((g) => g.id === body.data.giftId) : undefined;
  if (!body.success || !level || !gift || gift.price > level.budget) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const { seed, note } = body.data;
  const answer = await aiJudge(seed, level, gift, note, AbortSignal.timeout(DEADLINE_MS));
  return Response.json(answer ? { source: "ai", answer } : { source: "offline" });
}
