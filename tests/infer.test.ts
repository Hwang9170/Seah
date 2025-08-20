import { describe, it, expect } from 'vitest';
import { inferStepsFromText } from '@/lib/infer';

describe('inferStepsFromText', () => {
  it('detects keyword-based steps', () => {
    const text = '먼저 로그인하고 파일을 업로드한 뒤 제출하세요';
    const steps = inferStepsFromText(text);
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[0].title).toContain('로그인');
  });

  it('falls back to 3-step summary', () => {
    const text = '수업 정리 내용을 적어두었다. 집에서 다시 해본다.';
    const steps = inferStepsFromText(text);
    expect(steps).toHaveLength(3);
  });
});

