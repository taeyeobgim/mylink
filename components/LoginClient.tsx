'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Loader2,
  Lock,
  Moon,
  ShieldAlert,
  Sparkles,
  Sun,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

function GoogleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function getSafeRedirectTarget(): string {
  if (typeof window === 'undefined') return '/';
  const raw = new URLSearchParams(window.location.search).get('redirect');
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return '/';
}

export default function LoginGuidePage() {
  const router = useRouter();
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setIsDark(document.documentElement.classList.contains('dark'));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        router.replace(getSafeRedirectTarget());
        return;
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
      }
      return next;
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsSigningIn(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const name =
        result.user.displayName?.trim() ||
        result.user.email?.split('@')[0] ||
        '사용자';
      showToast(`${name}님, 환영합니다!`);
      router.replace(getSafeRedirectTarget());
    } catch (error: any) {
      if (
        error?.code === 'auth/popup-closed-by-user' ||
        error?.code === 'auth/cancelled-popup-request'
      ) {
        return;
      }
      console.error('Google login error:', error);
      setErrorMessage(
        error?.message || 'Google 로그인 중 오류가 발생했습니다. 다시 시도해 주세요.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--vds-bg)] text-[var(--vds-on-view1)] antialiased flex flex-col items-center transition-colors">
      {toastMessage && (
        <div className="fixed top-5 z-50 bg-[var(--vds-inverse-surface)] text-[var(--vds-on-inverse-surface)] px-4 py-2.5 rounded-full text-[13px] font-medium flex items-center gap-2 border border-[var(--vds-outline2)]">
          <CheckCircle2 className="w-4 h-4 text-[var(--vds-primary)] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TopBar */}
      <nav className="w-full border-b border-[var(--vds-outline1)] bg-[var(--vds-bg)] sticky top-0 z-30">
        <div className="w-full max-w-md mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-[var(--vds-primary)] shrink-0" />
            <span className="text-[15px] font-extrabold tracking-tight text-[var(--vds-on-view1)] whitespace-nowrap">
              MyLink
            </span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0 justify-end">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSigningIn || isAuthLoading}
              className="min-h-[36px] px-2.5 py-1.5 rounded-[8px] border border-[var(--vds-outline2)] bg-[var(--vds-surface1)] text-[12px] font-bold text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] inline-flex items-center justify-center gap-1.5 transition-colors break-keep text-center leading-tight disabled:opacity-50 cursor-pointer"
            >
              {isSigningIn ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>Google로 로그인</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="테마 전환"
              title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="min-h-[36px] min-w-[36px] shrink-0 px-2 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="w-full max-w-md px-4 py-10 flex-1 flex flex-col items-center justify-center">
        {isAuthLoading ? (
          <section className="w-full bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-8 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--vds-primary)] mx-auto mb-2.5" />
            <p className="text-[13px] font-medium text-[var(--vds-on-view2)]">
              로그인 상태를 확인하는 중입니다...
            </p>
          </section>
        ) : (
          <section className="w-full space-y-4">
            <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-6 text-center space-y-5">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center mx-auto border border-[var(--vds-outline1)]">
                <Lock className="w-5 h-5" />
              </div>

              <h1 className="text-[20px] font-extrabold text-[var(--vds-on-view1)] tracking-tight">
                로그인 후 사용할 수 있습니다
              </h1>

              {errorMessage && (
                <div className="bg-[var(--vds-error-container)] border border-[var(--vds-error)]/30 rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-left text-[12px] font-medium text-[var(--vds-error)]">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isSigningIn}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[8px] text-[14px] font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSigningIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <GoogleIcon className="w-4 h-4 bg-white rounded-full p-0.5 shrink-0" />
                )}
                <span>Google로 로그인</span>
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Footer */}
      <footer className="w-full max-w-md px-4 text-center pb-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[12px] font-medium text-[var(--vds-on-view2)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--vds-primary)]" />
          <span>
            Made with <strong className="font-bold text-[var(--vds-on-view1)]">마이링크 (MyLink)</strong>
          </span>
        </div>
        <p className="text-[11px] text-[var(--vds-on-view3)] mt-2">
          © {new Date().getFullYear()} 김태엽 (Taeyeob Gim) • All rights reserved.
        </p>
      </footer>
    </main>
  );
}
