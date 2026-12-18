import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80).optional().or(z.literal("")),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128).regex(/[a-z]/, "Password must include a lowercase letter.")
    .regex(/[A-Z]/, "Password must include an uppercase letter.")
    .regex(/[0-9]/, "Password must include a number."),
});

export async function POST(request: Request) {
  try {
    const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid registration details." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists. Sign in instead." }, { status: 409 });
    }

    const passwordHash = await hash(parsed.data.password, 12);
    await prisma.user.create({
      data: {
        email,
        name: parsed.data.name || null,
        passwordHash,
      },
    });

    return NextResponse.json({ message: "Account created. You can now sign in." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create your account right now. Please try again." }, { status: 500 });
  }
}
