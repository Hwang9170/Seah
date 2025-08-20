import { NextRequest } from 'next/server';
import { renderGifTutorial, renderPngCard } from '@/lib/render';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const kind = url.searchParams.get('kind') || 'card';
  const body = await req.json();

  if (kind === 'gif') {
    const buf = await renderGifTutorial(body);
    return new Response(buf, {
      headers: { 'Content-Type': 'image/gif', 'Content-Disposition': 'inline; filename="tutorial.gif"' }
    });
  }
  const buf = renderPngCard(body);
  return new Response(buf, {
    headers: { 'Content-Type': 'image/png', 'Content-Disposition': 'inline; filename="card.png"' }
  });
}

