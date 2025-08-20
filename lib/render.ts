import { createCanvas } from '@napi-rs/canvas';
import type { InferredStep } from './infer';
import GIFEncoder from 'gif-encoder-2';

export type CardInput = { title: string; steps: InferredStep[] };

const WIDTH = 800;
const HEIGHT = 1200;

export function renderPngCard({ title, steps }: CardInput): Buffer {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Header
  ctx.fillStyle = '#000';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(title, 40, 80);

  // Progress rail
  const labels = ['지금', '다음', '완료'];
  const railY = 140;
  const gap = 220;
  for (let i = 0; i < 3; i++) {
    const x = 60 + i * gap;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, railY, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(labels[i], x - 32, railY + 60);
  }

  // Steps (take 3)
  const s3 = steps.slice(0, 3);
  const baseY = 280;
  for (let i = 0; i < s3.length; i++) {
    const y = baseY + i * 260;
    drawStepBlock(ctx, 40, y, s3[i], i);
  }

  // Accent red ring on first step
  ctx.strokeStyle = '#D32F2F';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(60, railY, 30, 0, Math.PI * 2);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

function drawStepBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  step: InferredStep,
  index: number
) {
  // Icon placeholder
  ctx.fillStyle = '#EEE';
  ctx.strokeStyle = '#CCC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x, y, 120, 120);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#000';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(step.title, x + 160, y + 46);

  ctx.font = '28px sans-serif';
  ctx.fillText(step.description, x + 160, y + 90);
}

export function renderGifTutorial({ title, steps }: CardInput): Promise<Buffer> {
  return new Promise((resolve) => {
    const framesPerStep = 6; // ~2s per step at 9 fps → ~6s total
    const fps = 9;
    const totalFrames = Math.max(1, Math.min(3, steps.length || 3)) * framesPerStep;
    const encoder = new GIFEncoder(WIDTH, HEIGHT);
    const chunks: Buffer[] = [];
    encoder.on('data', (b) => chunks.push(b));
    encoder.on('end', () => resolve(Buffer.concat(chunks)));
    encoder.setDelay(Math.round(1000 / fps));
    encoder.setRepeat(0);
    encoder.start();

    for (let f = 0; f < totalFrames; f++) {
      const highlightIndex = Math.floor(f / framesPerStep);
      const canvas = createCanvas(WIDTH, HEIGHT);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.fillStyle = '#000';
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText(title, 40, 80);

      const labels = ['지금', '다음', '완료'];
      const railY = 140;
      const gap = 220;
      for (let i = 0; i < 3; i++) {
        const x = 60 + i * gap;
        ctx.strokeStyle = i === highlightIndex ? '#D32F2F' : '#000';
        ctx.lineWidth = i === highlightIndex ? 8 : 4;
        ctx.beginPath();
        ctx.arc(x, railY, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = 'bold 28px sans-serif';
        ctx.fillStyle = '#000';
        ctx.fillText(labels[i], x - 32, railY + 60);
      }

      const s3 = steps.slice(0, 3);
      const baseY = 280;
      for (let i = 0; i < s3.length; i++) {
        const y = baseY + i * 260;
        drawStepBlock(ctx as any, 40, y, s3[i], i);
        if (i === highlightIndex) {
          ctx.strokeStyle = '#D32F2F';
          ctx.lineWidth = 6;
          ctx.strokeRect(32, y - 8, 720, 150);
        }
      }

      encoder.addFrame(ctx as any);
    }

    encoder.finish();
  });
}

