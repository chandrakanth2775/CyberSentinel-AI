
import { createHmac, randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().trim().email().max(254),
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
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            "An account with this email already exists. Please sign in.",
        },
        { status: 409 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    const secret = process.env.AUTH_SECRET;

    if (!apiKey || !from || !secret) {
      return NextResponse.json(
        {
          error:
            "Email verification is not configured yet. Please contact the administrator.",
        },
        { status: 503 }
      );
    }

    const previous = await prisma.emailVerificationOtp.findUnique({
      where: { email },
    });

    const now = new Date();

    if (
      previous &&
      now.getTime() - previous.lastSentAt.getTime() < 60_000
    ) {
      return NextResponse.json(
        {
          error:
            "Please wait 60 seconds before requesting another code.",
        },
        { status: 429 }
      );
    }

    const code = randomInt(0, 1_000_000)
      .toString()
      .padStart(6, "0");

    const expiresAt = new Date(now.getTime() + 10 * 60_000);

    await prisma.emailVerificationOtp.upsert({
      where: { email },
      update: {
        codeHash: hashCode(email, code),
        expiresAt,
        verifiedAt: null,
        attempts: 0,
        lastSentAt: now,
      },
      create: {
        email,
        codeHash: hashCode(email, code),
        expiresAt,
        lastSentAt: now,
      },
    });

    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Your CyberSentinel AI verification code",
        text: `Your CyberSentinel AI verification code is ${code}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0f172a">
            <h2>Verify your email</h2>
            <p>Use this code to finish creating your CyberSentinel AI account:</p>
            <div style="font-size:32px;font-weight:700;letter-spacing:8px;padding:18px;background:#f1f5f9;border-radius:12px;text-align:center">${code}</div>
            <p>This code expires in 10 minutes. If you did not request it, ignore this email.</p>
          </div>
        `,
      }),
    });

    if (!delivery.ok) {
      await prisma.emailVerificationOtp.deleteMany({
        where: { email },
      });

      return NextResponse.json(
        {
          error:
            "We could not send the verification email. Check the email service configuration and try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { message: "Verification code sent. Check your inbox." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Send OTP error:", error);

    return NextResponse.json(
      {
        error:
          "Unable to send a verification code right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
