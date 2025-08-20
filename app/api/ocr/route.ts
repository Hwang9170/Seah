import { NextRequest, NextResponse } from 'next/server';
import Tesseract from 'tesseract.js';
import { detectSensitiveWords, maskSensitiveRegions, OcrWord } from '@/lib/privacy';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'file required' }, { status: 400 });
    }
    const ab = await file.arrayBuffer();
    const buffer = Buffer.from(ab);

    const { data } = await Tesseract.recognize(buffer, 'kor+eng');
    const words: OcrWord[] = (data.words || []).map((w: any) => ({
      text: w.text || '',
      bbox: { x0: w.bbox?.x0 || w.bbox?.x || 0, y0: w.bbox?.y0 || w.bbox?.y || 0, x1: w.bbox?.x1 || (w.bbox?.x || 0) + (w.bbox?.w || 0), y1: w.bbox?.y1 || (w.bbox?.y || 0) + (w.bbox?.h || 0) }
    }));
    const sensitive = detectSensitiveWords(words);
    if (sensitive.length > 0) {
      // 마스킹 처리(결과 이미지는 별도 저장/반환하지 않음)
      await maskSensitiveRegions(buffer, sensitive);
    }

    return NextResponse.json({ text: data.text || '' });
  } catch (e: any) {
    // 폴백: 실패 시 수동 입력 유도
    return NextResponse.json({ text: '', error: 'OCR_FAILED', message: e?.message }, { status: 200 });
  }
}

