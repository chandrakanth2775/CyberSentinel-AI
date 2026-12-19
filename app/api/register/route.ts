
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80).optional().or(z.literal("")),
  email: z.string().trim().email().max(254),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[a-z]/, "Password must include a lowercase letter.")
    .regex(/[A-Z]/, "Password must include an uppercase letter.")
    .regex(/[0-9]/, "Password must include a number."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid registration details.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const [existing, verification] = await Promise.all([
      prisma.user.findUnique({
        where: { email },
        select: { id: true },
      }),
      prisma.emailVerificationOtp.findUnique({
        where: { email },
      }),
    ]);

    if (existing) {
      return NextResponse.json(
        {
          error: "An account with this email already exists. Sign in instead.",
        },
        { status: 409 }
      );
    }

    if (
      !verification?.verifiedAt ||
      verification.expiresAt.getTime() <= Date.now()
    ) {
      return NextResponse.json(
        {
          error: "Verify your email with the OTP before creating your account.",
        },
        { status: 403 }
      );
    }

    const passwordHash = await hash(parsed.data.password, 12);

    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          email,
          name: parsed.data.name || null,
          passwordHash,
        },
      });

      await tx.emailVerificationOtp.deleteMany({
        where: { email },
      });
    });

    return NextResponse.json(
      {
        message: "Email verified and account created. You can now sign in.",
      },
      { status: 201 }
    );
  } catch (error) {
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : undefined;

    const errorName =
      error instanceof Error ? error.name : "UnknownError";

    const errorMessage =
      error instanceof Error
        ? error.message.replace(
            /postgres(?:ql)?:\/\/[^\s"'`]+/gi,
            "[DATABASE_URL REDACTED]"
          )
        : "Unknown error";

    console.error("[REGISTER ERROR]", {
      name: errorName,
      code: errorCode,
      message: errorMessage,
    });

    return NextResponse.json(
      {
        error: "Unable to create your account right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
