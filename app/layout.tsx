import type { Metadata } from "next";
import "./globals.css";
import QueryProvider from "../components/QueryProvider";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_ROBOTS,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_SHORT_NAME,
  TITLE_TEMPLATE,
  resolveMetadataBase,
} from "../lib/seo";

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: DEFAULT_TITLE,
    template: TITLE_TEMPLATE,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_SHORT_NAME,
  keywords: DEFAULT_KEYWORDS,
  authors: [{ name: "김태엽 (Taeyeob Gim)" }],
  creator: "김태엽 (Taeyeob Gim)",
  publisher: SITE_NAME,
  category: "technology",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: DEFAULT_ROBOTS,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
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
