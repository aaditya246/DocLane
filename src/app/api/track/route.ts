import { z } from "zod";
import { emailInput, referenceInput } from "@/server/importOrders";
import { trackOrder } from "@/server/orders";

const body = z.object({ reference: referenceInput, email: emailInput });

// POST rather than GET, so email addresses stay out of URLs, browser history and server logs.
export async function POST(request: Request): Promise<Response> {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Enter your order reference and your email." }, { status: 400 });
  }

  const view = await trackOrder(parsed.data.reference, parsed.data.email);
  if (!view) {
    return Response.json(
      { error: "We can't find an order with that reference and email. Check both and try again." },
      { status: 404 },
    );
  }
  return Response.json(view);
}
