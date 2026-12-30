import type { Metadata, Viewport } from 'next';
import Providers from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: '스터디카페 예약',
  description: '스터디카페 좌석 예약',
};

export const viewport: Viewport = {
  viewportFit: 'cover', // 하단 버튼이 아이폰 홈 바를 피하도록 safe-area 값을 받음
  interactiveWidget: 'resizes-content', // 키보드가 올라와도 하단 버튼이 보이게 함 (안드로이드)
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
