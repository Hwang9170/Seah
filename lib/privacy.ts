export type OcrWord = {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
};

// 간단한 민감정보 패턴 (대한민국)
const PHONE_RE = /(01[016789]|02|0[3-9][0-9])-?\d{3,4}-?\d{4}/;
const RID_RE = /\d{6}-?\d{7}/; // 주민등록번호 형태

export function detectSensitiveWords(words: OcrWord[]): OcrWord[] {
  return words.filter((w) => PHONE_RE.test(w.text) || RID_RE.test(w.text));
}

// 이미지 마스킹: 블러 대신 단색 박스로 가림(MVP)
import { createCanvas, loadImage } from '@napi-rs/canvas';

export async function maskSensitiveRegions(imageBuffer: Buffer, boxes: OcrWord[]) {
  const img = await loadImage(imageBuffer);
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  for (const b of boxes) {
    const x = Math.max(0, Math.min(img.width, b.bbox.x0));
    const y = Math.max(0, Math.min(img.height, b.bbox.y0));
    const w = Math.max(1, Math.min(img.width - x, b.bbox.x1 - b.bbox.x0));
    const h = Math.max(1, Math.min(img.height - y, b.bbox.y1 - b.bbox.y0));
    ctx.fillRect(x, y, w, h);
  }
  return canvas.toBuffer('image/png');
}

