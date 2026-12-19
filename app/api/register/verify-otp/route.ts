
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().trim().email().max(254),
  code: z.string().regex(/^\d{6}$/, "Enter the six-digit verification code."),
});

const hashCode = (email: string, code: string) =>
  createHmac("sha256", process.env.AUTH_SECRET!)
    .update(`${email}:${code}`)
    .digest("hex");

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(
      await request.json().catch(() => null)
    );

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid verification details.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    if (!process.env.AUTH_SECRET) {
      return NextResponse.json(
        { error: "Email verification is not configured." },
        { status: 503 }
      );
    }

    const record = await prisma.emailVerificationOtp.findUnique({
      where: { email },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Request a new verification code first." },
        { status: 404 }
      );
    }

    if (record.verifiedAt) {
      return NextResponse.json(
        { message: "Email verified successfully." },
        { status: 200 }
      );
    }

    if (record.expiresAt.getTime() <= Date.now()) {
      await prisma.emailVerificationOtp.deleteMany({
        where: { email },
      });

      return NextResponse.json(
        { error: "This code has expired. Request a new one." },
        { status: 410 }
      );
    }

    if (record.attempts >= 5) {
      await prisma.emailVerificationOtp.deleteMany({
        where: { email },
      });

      return NextResponse.json(
        {
          error: "Too many incorrect attempts. Request a new code.",
        },
        { status: 429 }
      );
    }

    const expected = Buffer.from(record.codeHash, "hex");
    const supplied = Buffer.from(
      hashCode(email, parsed.data.code),
      "hex"
    );

    if (
      expected.length !== supplied.length ||
      !timingSafeEqual(expected, supplied)
    ) {
      const attempts = record.attempts + 1;

      await prisma.emailVerificationOtp.update({
        where: { email },
        data: { attempts },
      });

      return NextResponse.json(
        {
          error:
            attempts >= 5
              ? "Too many incorrect attempts. Request a new code."
              : "That code is incorrect. Please try again.",
        },
        { status: attempts >= 5 ? 429 : 400 }
      );
    }

    await prisma.emailVerificationOtp.update({
      where: { email },
      data: { verifiedAt: new Date() },
    });

    return NextResponse.json(
      { message: "Email verified successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Verify OTP error:", error);

    return NextResponse.json(
      {
        error:
          "Unable to verify this code right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
