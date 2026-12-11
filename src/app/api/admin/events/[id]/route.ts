import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  isTakedown: z.boolean(),
  takedownReason: z.string().max(300).optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const event = await prisma.event.update({
    where: { id },
    data: {
      isTakedown: parsed.data.isTakedown,
      takedownReason: parsed.data.isTakedown
        ? parsed.data.takedownReason || "Taken down by platform administrator."
        : null,
    },
    select: { id: true, name: true, isTakedown: true, takedownReason: true },
  });

  return NextResponse.json({ event });
}
