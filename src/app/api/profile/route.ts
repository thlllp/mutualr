import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isValidZip } from "@/lib/geo";

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  bio: z.string().trim().max(500).optional(),
  zip: z.string().trim(),
  radiusMiles: z.number().int().min(1).max(50),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, bio, zip, radiusMiles } = parsed.data;

  if (!isValidZip(zip)) {
    return NextResponse.json({ error: "Invalid US zip code" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name, bio: bio || null, zip, radiusMiles },
  });

  return NextResponse.json({ ok: true });
}
