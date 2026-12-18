import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { z } from 'zod';
import { runDefensiveAnalysis } from '@/lib/agents';

export const runtime = 'nodejs';
const schema = z.object({ type: z.enum(['url', 'email', 'log']), input: z.string().trim().min(5).max(12000) });

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    const body = schema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ error: 'Provide a valid analysis type and 5–12,000 characters of input.' }, { status: 400 });
    }

    const result = await runDefensiveAnalysis(body.data.type, body.data.input);
    return NextResponse.json({ ...result, createdAt: new Date().toISOString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Analysis failed.';
    const apiStatus = typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : 0;
    const status = message.includes('GEMINI_API_KEY')
      ? 503
      : apiStatus === 429
        ? 429
        : apiStatus >= 500 && apiStatus <= 599
          ? 503
          : 500;

    return NextResponse.json({ error: message }, { status });
  }
}
