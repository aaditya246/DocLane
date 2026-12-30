import { z } from "zod";
import { STAGES } from "@/domain/types";
import { referenceInput } from "@/server/importOrders";
import { moveOrder } from "@/server/orders";

const name = z.string("Enter your name.").trim().min(1, "Enter your name.").max(100);
const common = {
  expectedStage: z.enum(STAGES, "Say which stage you expect the order to be at."),
  changedBy: name,
};

const body = z.discriminatedUnion(
  "action",
  [
    z.object({ action: z.literal("advance"), ...common }),
    z.object({
      action: z.literal("hold"),
      reason: z
        .string("Give a reason for the hold.")
        .trim()
        .min(1, "Give a reason for the hold.")
        .max(500),
      ...common,
    }),
    z.object({ action: z.literal("release"), ...common }),
  ],
  "The action must be advance, hold or release.",
);

const STATUS = { NOT_FOUND: 404, STALE: 409, NOT_ALLOWED: 422 } as const;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reference: string }> },
): Promise<Response> {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const { expectedStage, changedBy, ...move } = parsed.data;
  const reference = referenceInput.parse((await params).reference);
  const outcome = await moveOrder({ reference, move, expectedStage, changedBy });

  if (!outcome.ok) return Response.json({ error: outcome.error }, { status: STATUS[outcome.code] });
  return Response.json({ stage: outcome.stage });
}
