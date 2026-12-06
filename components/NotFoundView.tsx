import Link from 'next/link';
import { ArrowLeft, SearchX, Sparkles } from 'lucide-react';

export default function NotFoundView() {
  return (
    <main className="min-h-screen bg-[var(--vds-bg)] text-[var(--vds-on-view1)] antialiased flex flex-col items-center">
      {/* TopBar */}
      <nav className="w-full border-b border-[var(--vds-outline1)] bg-[var(--vds-bg)] sticky top-0 z-30">
        <div className="w-full max-w-md mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[var(--vds-primary)] shrink-0" />
            <span className="text-[15px] font-extrabold tracking-tight text-[var(--vds-on-view1)] whitespace-nowrap">
              마이링크
            </span>
          </Link>
          <Link
            href="/"
            className="min-h-[36px] px-3 rounded-[8px] border border-[var(--vds-outline2)] bg-[var(--vds-surface1)] text-[12px] font-bold text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] inline-flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>홈으로</span>
          </Link>
        </div>
      </nav>

      {/* 404 Content */}
      <div className="w-full max-w-md px-4 py-12 flex-1 flex flex-col items-center justify-center">
        <section className="w-full bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-[12px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] border border-[var(--vds-outline1)] flex items-center justify-center mx-auto">
            <SearchX className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view-primary)]">
              404 Not Found
            </span>
            <h1 className="text-[20px] font-extrabold text-[var(--vds-on-view1)] tracking-tight">
              페이지를 찾을 수 없습니다
            </h1>
            <p className="text-[13px] leading-[1.4] text-[var(--vds-on-view2)]">
              요청하신 Display Name의 사용자가 존재하지 않거나 주소가 변경되었습니다.
            </p>
          </div>

          <Link
            href="/"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[8px] text-[14px] font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>홈으로 돌아가기</span>
          </Link>
        </section>
      </div>

      <footer className="w-full max-w-md px-4 text-center pb-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[12px] font-medium text-[var(--vds-on-view2)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--vds-primary)]" />
          <span>
            Made with{' '}
            <strong className="font-bold text-[var(--vds-on-view1)]">
              마이링크 (MyLink)
            </strong>
          </span>
        </div>
      </footer>
    </main>
  );
}
