'use client';
import React, { useState } from 'react';

type Step = { title: string; description: string };

export default function HomePage() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string>('');
  const [steps, setSteps] = useState<Step[]>([]);
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const onFile = (f: File) => {
    setImage(f);
    setPreview(URL.createObjectURL(f));
  };

  async function handleProcess() {
    if (!image) return;
    setBusy(true);
    setCardUrl(null);
    setGifUrl(null);
    try {
      const fd = new FormData();
      fd.append('file', image);
      const res = await fetch('/api/ocr', { method: 'POST', body: fd });
      const data = await res.json();
      setOcrText(data.text || '');

      const inf = await fetch('/api/infer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: data.text || '' })
      });
      const infData = await inf.json();
      setSteps(infData.steps || []);
    } finally {
      setBusy(false);
    }
  }

  async function handleRender(kind: 'card' | 'gif') {
    setBusy(true);
    try {
      const res = await fetch(`/api/render?kind=${kind}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: '오늘의 따라하기', steps })
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (kind === 'card') setCardUrl(url);
      else setGifUrl(url);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-high-contrast={highContrast} className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">오늘의 따라하기</h1>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
          />
          고대비
        </label>
      </header>

      <div className="space-y-2">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => e.target.files && onFile(e.target.files[0])}
          className="w-full"
        />
        {preview && (
          <img src={preview} alt="preview" className="w-full rounded border" />
        )}
        <button
          onClick={handleProcess}
          disabled={!image || busy}
          className="w-full bg-black text-white rounded text-lg py-3 disabled:opacity-50"
        >
          서버 OCR 실행
        </button>
      </div>

      {ocrText && (
        <textarea
          className="w-full border rounded p-2"
          rows={5}
          value={ocrText}
          onChange={(e) => setOcrText(e.target.value)}
        />
      )}

      {steps.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">단계 미리보기</h2>
          <ol className="list-decimal pl-6 space-y-1">
            {steps.map((s, i) => (
              <li key={i}>
                <span className="font-semibold">{s.title}</span> — {s.description}
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleRender('card')}
              disabled={busy || steps.length === 0}
              className="bg-brand text-white rounded text-lg py-3 disabled:opacity-50"
            >
              이미지 카드(PNG)
            </button>
            <button
              onClick={() => handleRender('gif')}
              disabled={busy || steps.length === 0}
              className="bg-gray-900 text-white rounded text-lg py-3 disabled:opacity-50"
            >
              튜토리얼(GIF)
            </button>
          </div>
        </div>
      )}

      {(cardUrl || gifUrl) && (
        <section className="space-y-2">
          {cardUrl && (
            <div>
              <h3 className="font-semibold">카드</h3>
              <img src={cardUrl} alt="card" className="w-full border rounded" />
              <a href={cardUrl} download="card.png" className="underline text-sm">
                다운로드
              </a>
            </div>
          )}
          {gifUrl && (
            <div>
              <h3 className="font-semibold">튜토리얼</h3>
              <img src={gifUrl} alt="gif" className="w-full border rounded" />
              <a href={gifUrl} download="tutorial.gif" className="underline text-sm">
                다운로드
              </a>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

