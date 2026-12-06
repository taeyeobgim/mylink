import type { Metadata } from "next";
import "./globals.css";
import QueryProvider from "../components/QueryProvider";

export const metadata: Metadata = {
  title: "마이링크 (MyLink) | 단 하나의 링크로 모든 채널을 연결하세요",
  description: "단 하나의 링크로 크리에이터의 모든 채널과 콘텐츠를 연결하는 한국형 링크인바이오 서비스.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="dark h-full antialiased">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--vds-bg)] text-[var(--vds-on-view1)]">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
