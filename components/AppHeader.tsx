'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  Layers,
  Loader2,
  LogOut,
  Moon,
  Share2,
  Sun,
  User as UserIcon,
  UserCog,
} from 'lucide-react';
import { User } from 'firebase/auth';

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

interface AppHeaderProps {
  user: User | null;
  isAuthLoading: boolean;
  isAuthActionLoading?: boolean;
  userDisplayName: string;
  userPhotoURL?: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onShare?: () => void;
  onLogin?: () => void;
  onLogout?: () => void;
  onEditProfile?: () => void;
  maxWidthClass?: string;
}

export default function AppHeader({
  user,
  isAuthLoading,
  isAuthActionLoading = false,
  userDisplayName,
  userPhotoURL = '',
  isDark,
  onToggleTheme,
  onShare,
  onLogin,
  onLogout,
  onEditProfile,
  maxWidthClass = 'max-w-md',
}: AppHeaderProps) {
  const pathname = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const personalPageHref = `/${encodeURIComponent(userDisplayName)}`;
  const isHome = pathname === '/';
  const isStatsPage = pathname === '/stats';
  const isOnPersonalPage =
    pathname === personalPageHref ||
    decodeURIComponent(pathname || '') === `/${userDisplayName}`;

  useEffect(() => {
    setAvatarImgError(false);
  }, [userPhotoURL]);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  const initialChar = (userDisplayName.trim() || 'U')
    .slice(0, 1)
    .toUpperCase();

  return (
    <nav className="w-full border-b border-[var(--vds-outline1)] bg-[var(--vds-bg)] sticky top-0 z-30">
      <div className={`w-full ${maxWidthClass} mx-auto px-4 h-14 flex items-center justify-between gap-2`}>
        {/* 좌측 브랜드 + 헤더 내 개인별 페이지 & 통계 이동 */}
        <div className="flex items-center gap-1.5 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-1.5 min-w-0 shrink-0 hover:opacity-85 transition-opacity"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--vds-primary)] shrink-0" />
            <span className="text-[15px] font-extrabold tracking-tight text-[var(--vds-on-view1)] whitespace-nowrap">
              마이링크
            </span>
          </Link>

          {user && !isAuthLoading && (
            <>
              <Link
                href={personalPageHref}
                title={`내 개인 페이지 (${personalPageHref})로 이동`}
                className={`min-h-[30px] px-2 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap border ${
                  isOnPersonalPage
                    ? 'bg-[var(--vds-primary-container)] border-[var(--vds-primary)] text-[var(--vds-on-view-primary)]'
                    : 'bg-[var(--vds-surface1)] border-[var(--vds-outline1)] text-[var(--vds-on-view2)] hover:border-[var(--vds-primary)] hover:text-[var(--vds-on-view1)]'
                }`}
              >
                <span className="truncate max-w-[64px]">내 페이지</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" />
              </Link>
              <Link
                href="/stats"
                title="링크 통계 페이지로 이동"
                className={`min-h-[30px] px-2 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap border ${
                  isStatsPage
                    ? 'bg-[var(--vds-primary-container)] border-[var(--vds-primary)] text-[var(--vds-on-view-primary)]'
                    : 'bg-[var(--vds-surface1)] border-[var(--vds-outline1)] text-[var(--vds-on-view2)] hover:border-[var(--vds-primary)] hover:text-[var(--vds-on-view1)]'
                }`}
              >
                <BarChart3 className="w-3 h-3 shrink-0" />
                <span>통계</span>
              </Link>
            </>
          )}
        </div>

        {/* 우측 프로필 드롭다운 / 로그인 + 테마 + 공유 */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isAuthLoading ? (
            <div className="min-h-[36px] px-2.5 rounded-[8px] border border-[var(--vds-outline1)] bg-[var(--vds-surface1)] inline-flex items-center justify-center">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--vds-on-view3)]" />
            </div>
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-expanded={isDropdownOpen}
                aria-haspopup="menu"
                title="프로필 메뉴 열기"
                className={`min-h-[36px] pl-1.5 pr-2 rounded-[8px] border text-[12px] font-bold text-[var(--vds-on-view1)] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isDropdownOpen
                    ? 'bg-[var(--vds-surface1)] border-[var(--vds-primary)]'
                    : 'bg-[var(--vds-surface1)] border-[var(--vds-outline2)] hover:border-[var(--vds-primary)]'
                }`}
              >
                {userPhotoURL && !avatarImgError ? (
                  <img
                    src={userPhotoURL}
                    alt={`${userDisplayName} 아바타`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarImgError(true)}
                    className="w-5 h-5 rounded-full object-cover border border-[var(--vds-outline1)] shrink-0"
                  />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center text-[10px] font-extrabold shrink-0">
                    {initialChar}
                  </span>
                )}
                <span className="truncate max-w-[72px]">{userDisplayName}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--vds-on-view3)] transition-transform shrink-0 ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isDropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-[12px] bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] p-1.5 z-50"
                >
                  {/* 사용자 정보 헤더 */}
                  <div className="px-2.5 py-2 border-b border-[var(--vds-outline1)] mb-1 text-left">
                    <p className="text-[13px] font-extrabold text-[var(--vds-on-view1)] truncate">
                      {userDisplayName}
                    </p>
                    {user.email && (
                      <p className="text-[11px] text-[var(--vds-on-view2)] truncate">
                        {user.email}
                      </p>
                    )}
                    <p className="text-[11px] font-mono text-[var(--vds-on-view-primary)] truncate mt-0.5">
                      /{userDisplayName}
                    </p>
                  </div>

                  {/* 개인 별 페이지 이동 */}
                  <Link
                    href={personalPageHref}
                    role="menuitem"
                    onClick={() => setIsDropdownOpen(false)}
                    className={`w-full min-h-[40px] px-2.5 rounded-[8px] flex items-center justify-between gap-2 text-[12px] font-bold transition-colors ${
                      isOnPersonalPage
                        ? 'bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)]'
                        : 'text-[var(--vds-on-view1)] hover:bg-[var(--vds-surface1)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <UserIcon className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                      <span className="truncate">내 개인 페이지</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[var(--vds-on-view3)] shrink-0" />
                  </Link>

                  {/* 링크 관리 홈 */}
                  <Link
                    href="/"
                    role="menuitem"
                    onClick={() => setIsDropdownOpen(false)}
                    className={`w-full min-h-[40px] px-2.5 rounded-[8px] flex items-center gap-2 text-[12px] font-medium transition-colors ${
                      isHome
                        ? 'bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] font-bold'
                        : 'text-[var(--vds-on-view1)] hover:bg-[var(--vds-surface1)]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-[var(--vds-on-view2)] shrink-0" />
                    <span>내 링크 관리</span>
                  </Link>

                  {/* 통계 페이지 */}
                  <Link
                    href="/stats"
                    role="menuitem"
                    onClick={() => setIsDropdownOpen(false)}
                    className={`w-full min-h-[40px] px-2.5 rounded-[8px] flex items-center gap-2 text-[12px] font-medium transition-colors ${
                      isStatsPage
                        ? 'bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] font-bold'
                        : 'text-[var(--vds-on-view1)] hover:bg-[var(--vds-surface1)]'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                    <span>통계 &amp; 애널리틱스</span>
                  </Link>

                  {/* 프로필 수정 */}
                  {onEditProfile ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsDropdownOpen(false);
                        onEditProfile();
                      }}
                      className="w-full min-h-[40px] px-2.5 rounded-[8px] flex items-center gap-2 text-[12px] font-medium text-[var(--vds-on-view1)] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer text-left"
                    >
                      <UserCog className="w-3.5 h-3.5 text-[var(--vds-on-view2)] shrink-0" />
                      <span>프로필 수정</span>
                    </button>
                  ) : (
                    <Link
                      href="/?edit=profile"
                      role="menuitem"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full min-h-[40px] px-2.5 rounded-[8px] flex items-center gap-2 text-[12px] font-medium text-[var(--vds-on-view1)] hover:bg-[var(--vds-surface1)] transition-colors"
                    >
                      <UserCog className="w-3.5 h-3.5 text-[var(--vds-on-view2)] shrink-0" />
                      <span>프로필 수정</span>
                    </Link>
                  )}

                  {/* 로그아웃 */}
                  {onLogout && (
                    <div className="pt-1 mt-1 border-t border-[var(--vds-outline1)]">
                      <button
                        type="button"
                        role="menuitem"
                        disabled={isAuthActionLoading}
                        onClick={() => {
                          setIsDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full min-h-[40px] px-2.5 rounded-[8px] flex items-center gap-2 text-[12px] font-bold text-[var(--vds-error)] hover:bg-[var(--vds-error-container)] transition-colors cursor-pointer disabled:opacity-50 text-left"
                      >
                        {isAuthActionLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        ) : (
                          <LogOut className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>로그아웃</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            onLogin && (
              <button
                type="button"
                onClick={onLogin}
                disabled={isAuthActionLoading}
                className="min-h-[36px] px-2.5 rounded-[8px] border border-[var(--vds-outline2)] bg-[var(--vds-surface1)] text-[12px] font-bold text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                {isAuthActionLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>Google로 로그인</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="테마 전환"
            title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className="min-h-[36px] min-w-[36px] px-2 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-center transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {onShare && (
            <button
              type="button"
              onClick={onShare}
              aria-label="프로필 공유"
              title="프로필 공유"
              className="min-h-[36px] px-2.5 rounded-[8px] border border-[var(--vds-outline2)] text-[12px] font-bold text-[var(--vds-on-view1)] hover:bg-[var(--vds-surface1)] inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">공유</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
