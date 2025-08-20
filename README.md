Seah MVP: 종이 메모 → 사진 → OCR → 절차 카드/영상 자동 생성

개요
- 대상: 디지털 도구가 서툰 만학도 사용자를 위한 시각 안내 자동 생성 서비스
- 흐름: 사진 업로드 → 서버 OCR → 단계 추론(룰 + LLM 훅 옵션) → 템플릿 합성 → PNG/MP4 반환
- 접근성: 큰 글씨/큰 버튼/고대비, 3칸 진행(지금/다음/완료)

구성
- Frontend: Next.js 14(App Router) + TypeScript + TailwindCSS
- Backend: 제거(Next.js API Route로 통합)
- 로컬 파일 사용, /tmp 보관 옵션
- Playwright E2E(간단)

빠른 시작
1) 환경 파일 준비
```bash
cp .env.sample .env
```

2) 로컬 실행
```bash
npm i
npm run dev
```
- 웹/API: http://localhost:3000

기능
- 사진 업로드(모바일 우선)
- 서버 OCR 실행 → 텍스트 추출, 민감정보(전화/주민번호) 블러 마스킹
- 단계 추론: 키워드 룰(로그인/비밀번호/업로드/파일/제출/저장/공유/권한 등) + 간단 분리 룰
- 템플릿 합성: 3단계 카드 PNG(큰 글씨/아이콘/빨간 원 강조)
- 영상 생성(옵션): 6~10초 MP4/GIF(단계별 하이라이트 슬라이드)
- 결과 미리보기 → 다운로드/공유(로컬 링크)
- 고대비 모드 토글, 버튼≥48dp, 글씨≥18px

환경 변수(.env.local)
- STORAGE_DIR=/tmp/seah
- RETAIN_FILES_HOURS=0  # 0이면 즉시 삭제, >0이면 보관

개발 메모
- 백엔드 컨테이너는 tesseract-ocr, ffmpeg, Noto CJK 폰트를 포함합니다.
- LLM 훅은 /ai/steps 엔드포인트로 모의 응답을 제공합니다(USE_LLM_HOOK=true 시).
- Google Vision은 기능 플래그만 제공되며, 키/자격 증명 경로를 추가 설정해야 합니다.

테스트
- E2E: `npx playwright install && npm run e2e`

라이선스
- 교육/연구 목적의 예시 코드.

