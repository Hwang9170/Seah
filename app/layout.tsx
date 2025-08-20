import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Seah – 따라하기 카드',
  description: '사진 → OCR → 3단계 시각 가이드'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-white text-black">
        <main className="max-w-md mx-auto p-4">{children}</main>
      </body>
    </html>
  );
}

