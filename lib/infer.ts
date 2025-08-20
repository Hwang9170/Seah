export type InferredStep = { title: string; description: string };

const KEYWORDS = [
  '로그인',
  '아이디',
  '비밀번호',
  '저장',
  '내보내기',
  '제출',
  '업로드',
  '파일',
  '권한',
  '공유'
];

function splitSentences(text: string): string[] {
  return text
    .split(/[\n\r\.\!\?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function inferStepsFromText(raw: string): InferredStep[] {
  const text = raw.replace(/\s+/g, ' ').slice(0, 2000);
  const lower = text.toLowerCase();
  const sentences = splitSentences(text);

  const hits = new Set<string>();
  for (const k of KEYWORDS) {
    if (text.includes(k) || lower.includes(k.toLowerCase())) hits.add(k);
  }

  const steps: InferredStep[] = [];
  if (hits.size > 0) {
    const ordered = KEYWORDS.filter((k) => hits.has(k));
    const to3 = ordered.slice(0, 3);
    for (const k of to3) {
      steps.push({ title: k, description: summarize(k, sentences) });
    }
  } else {
    // 자유 서술 → 요약 3스텝
    const top3 = sentences.slice(0, 3);
    const fallback = ['시작', '진행', '완료'];
    for (let i = 0; i < 3; i++) {
      const s = top3[i] || fallback[i];
      steps.push({ title: fallback[i], description: limitLen(s) });
    }
  }

  return steps;
}

function summarize(keyword: string, sentences: string[]): string {
  const line = sentences.find((s) => s.includes(keyword));
  return limitLen(line || `${keyword} 진행`);
}

function limitLen(s: string): string {
  return s.length > 15 ? s.slice(0, 15) + '…' : s;
}

