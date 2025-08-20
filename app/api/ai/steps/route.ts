import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

// LLM 훅 인터페이스 (모의)
export async function POST(_req: NextRequest) {
  if (process.env.USE_LLM_HOOK !== 'true') {
    return NextResponse.json({ enabled: false, steps: [] });
  }
  // 주석: 실제 LLM 호출 자리에 API 연동
  return NextResponse.json({
    enabled: true,
    steps: [
      { title: '로그인', description: '앱을 열고 로그인' },
      { title: '업로드', description: '파일을 선택하여 올리기' },
      { title: '제출', description: '확인 후 제출' }
    ]
  });
}

