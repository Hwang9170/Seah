import { NextRequest, NextResponse } from 'next/server';
import { inferStepsFromText } from '@/lib/infer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const text = typeof body.text === 'string' ? body.text : '';
  const steps = inferStepsFromText(text);
  return NextResponse.json({ steps });
}

