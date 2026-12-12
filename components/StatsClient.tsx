'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  Award,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Globe,
  Heart,
  Layers,
  Loader2,
  MousePointerClick,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import AppHeader from './AppHeader';
import StatsCharts from './StatsCharts';
import { useLinksQuery, useProfileQuery } from '../hooks/useMyLinkQueries';

export default function StatsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isDark, setIsDark] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isAuthActionLoading, setIsAuthActionLoading] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setIsDark(document.documentElement.classList.contains('dark'));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const currentUid = user?.uid ?? null;

  useEffect(() => {
    if (isAuthLoading) return;
    if (!currentUid) {
      router.replace('/login?redirect=/stats');
    }
  }, [currentUid, isAuthLoading, router]);

  const {
    data: links = [],
    isLoading: isLinksLoading,
    isFetching: isRefreshingLinks,
    error: linksError,
    refetch: refetchLinks,
  } = useLinksQuery(currentUid);

  const { data: userProfile = null } = useProfileQuery(currentUid, user);

  const fallbackDisplayName =
    user?.displayName?.trim() || user?.email?.split('@')[0] || '사용자';
  const userDisplayName =
    userProfile?.displayName?.trim() || fallbackDisplayName;
  const userPhotoURL = userProfile
    ? userProfile.photoURL
    : user?.photoURL || '';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
      }
      return next;
    });
  };

  const handleShareProfile = () => {
    if (typeof window !== 'undefined') {
      const shareTarget = user
        ? `${window.location.origin}/${encodeURIComponent(userDisplayName)}`
        : window.location.href;
      navigator.clipboard.writeText(shareTarget);
      showToast('개인 페이지 공유 링크가 복사되었습니다.');
    }
  };

  const handleLogout = async () => {
    setIsAuthActionLoading(true);
    try {
      await signOut(auth);
      queryClient.clear();
      showToast('로그아웃되었습니다.');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : '오류가 발생했습니다.';
      showToast(`로그아웃 실패: ${message}`);
    } finally {
      setIsAuthActionLoading(false);
    }
  };

  const categories = useMemo(() => {
    const list = Array.from(new Set(links.map((item) => item.category || '기타')));
    return ['전체', ...list];
  }, [links]);

  useEffect(() => {
    if (selectedCategory !== '전체' && !categories.includes(selectedCategory)) {
      setSelectedCategory('전체');
    }
  }, [categories, selectedCategory]);

  // 모든 링크 합산 총 클릭수
  const totalClicks = useMemo(() => {
    return links.reduce((acc, curr) => acc + (curr.clicks ?? 0), 0);
  }, [links]);

  const favoriteCount = useMemo(() => {
    return links.filter((link) => link.isFavorite).length;
  }, [links]);

  const averageClicks = useMemo(() => {
    if (links.length === 0) return '0';
    const avg = totalClicks / links.length;
    return Number.isInteger(avg) ? avg.toLocaleString() : avg.toFixed(1);
  }, [links.length, totalClicks]);

  const rankedAllLinks = useMemo(() => {
    return [...links].sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0));
  }, [links]);

  const topLink = rankedAllLinks[0] ?? null;

  const filteredRankedLinks = useMemo(() => {
    if (selectedCategory === '전체') return rankedAllLinks;
    return rankedAllLinks.filter((link) => link.category === selectedCategory);
  }, [rankedAllLinks, selectedCategory]);

  const firestoreError = linksError
    ? linksError.message || 'Firestore에서 통계 데이터를 불러오지 못했습니다.'
    : null;

  return (
    <main className="min-h-screen bg-[var(--vds-bg)] text-[var(--vds-on-view1)] antialiased flex flex-col items-center transition-colors">
      {/* VDS Toast */}
      {toastMessage && (
        <div className="fixed top-5 z-50 bg-[var(--vds-inverse-surface)] text-[var(--vds-on-inverse-surface)] px-4 py-2.5 rounded-full text-[13px] font-medium flex items-center gap-2 border border-[var(--vds-outline2)]">
          <CheckCircle2 className="w-4 h-4 text-[var(--vds-primary)] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TopBar */}
      <AppHeader
        user={user}
        isAuthLoading={isAuthLoading}
        isAuthActionLoading={isAuthActionLoading}
        userDisplayName={userDisplayName}
        userPhotoURL={userPhotoURL}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onShare={handleShareProfile}
        onLogout={handleLogout}
        maxWidthClass="max-w-2xl"
      />

      <div className="w-full max-w-2xl px-4 pt-6 pb-10 flex-1 flex flex-col">
        {isAuthLoading || !user ? (
          <section className="w-full my-auto bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-8 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--vds-primary)] mx-auto mb-2.5" />
            <p className="text-[13px] font-medium text-[var(--vds-on-view2)]">
              {isAuthLoading
                ? '로그인 상태를 확인하는 중입니다...'
                : '로그인이 필요합니다. 로그인 페이지로 이동하는 중입니다...'}
            </p>
          </section>
        ) : (
          <div className="space-y-5">
            {/* Page Header (PRD S-05) */}
            <header className="flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] border border-[var(--vds-outline1)] flex items-center justify-center shrink-0">
                      <BarChart3 className="w-4 h-4" />
                    </span>
                    <h1 className="text-[20px] font-extrabold text-[var(--vds-on-view1)] tracking-tight break-keep">
                      통계 &amp; 애널리틱스
                    </h1>
                  </div>
                  <p className="text-[13px] font-normal text-[var(--vds-on-view2)] mt-1.5 leading-[1.4] break-keep">
                    {userDisplayName}님의 모든 링크 누적 클릭 수와 카테고리별 성과를 확인하세요.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => refetchLinks()}
                    disabled={isRefreshingLinks}
                    title="통계 새로고침"
                    aria-label="통계 새로고침"
                    className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] inline-flex items-center justify-center gap-1.5 text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-50 break-keep text-center"
                  >
                    <RefreshCw
                      className={`w-4 h-4 shrink-0 ${
                        isRefreshingLinks ? 'animate-spin text-[var(--vds-primary)]' : ''
                      }`}
                    />
                    <span className="hidden sm:inline">새로고침</span>
                  </button>
                  <Link
                    href="/"
                    className="min-h-[44px] px-3.5 py-2 rounded-[8px] bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] hover:border-[var(--vds-primary)] text-[12px] font-bold text-[var(--vds-on-view1)] inline-flex items-center justify-center gap-1.5 transition-colors break-keep text-center leading-snug"
                  >
                    <Layers className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                    <span>링크 관리</span>
                  </Link>
                </div>
              </div>

              {/* FilterChip (PRD 4.4 rounded.full) */}
              {links.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`min-h-[34px] text-[12px] px-3.5 rounded-full transition-colors cursor-pointer border ${
                        selectedCategory === cat
                          ? 'bg-[var(--vds-primary)] text-[var(--vds-on-primary)] border-transparent font-bold'
                          : 'bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] font-medium'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </header>

            {/* Error Callout */}
            {firestoreError && (
              <div className="bg-[var(--vds-error-container)] border border-[var(--vds-error)]/30 rounded-[8px] px-3.5 py-3 flex items-center gap-2 text-[12px] font-medium text-[var(--vds-error)]">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{firestoreError}</span>
              </div>
            )}

            {/* Loading State */}
            {isLinksLoading ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="bg-[var(--vds-surface2)] border border-[var(--vds-outline1)] rounded-[12px] p-4 animate-pulse space-y-2"
                    >
                      <div className="h-3 w-16 bg-[var(--vds-surface1)] rounded" />
                      <div className="h-6 w-20 bg-[var(--vds-surface1)] rounded" />
                      <div className="h-3 w-24 bg-[var(--vds-surface1)] rounded" />
                    </div>
                  ))}
                </div>
                <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline1)] rounded-[12px] p-10 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[var(--vds-primary)] mx-auto mb-2" />
                  <p className="text-[12px] font-medium text-[var(--vds-on-view2)]">
                    링크 통계 데이터를 불러오는 중입니다...
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Summary Cards (4-column desktop, 2-column mobile - Wireframe S-05) */}
                <section
                  aria-label="주요 통계 요약"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                >
                  {/* 1. 총 클릭수 (모든 링크 합산) - Primary 강조 */}
                  <div className="bg-[var(--vds-surface2)] border border-[var(--vds-primary)]/40 rounded-[12px] p-3.5 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[12px] font-medium text-[var(--vds-on-view2)]">
                        총 클릭수
                      </span>
                      <span className="w-7 h-7 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center shrink-0">
                        <MousePointerClick className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div>
                      <p className="text-[22px] font-extrabold text-[var(--vds-on-view-primary)] tracking-tight leading-tight">
                        {totalClicks.toLocaleString()}
                        <span className="text-[13px] font-bold ml-0.5">회</span>
                      </p>
                      <p className="text-[11px] font-normal text-[var(--vds-on-view3)] mt-1">
                        모든 링크 합산 ({links.length}개)
                      </p>
                    </div>
                  </div>

                  {/* 2. 등록된 링크 */}
                  <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3.5 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[12px] font-medium text-[var(--vds-on-view2)]">
                        등록 링크
                      </span>
                      <span className="w-7 h-7 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] flex items-center justify-center shrink-0">
                        <Layers className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div>
                      <p className="text-[22px] font-extrabold text-[var(--vds-on-view1)] tracking-tight leading-tight">
                        {links.length.toLocaleString()}
                        <span className="text-[13px] font-bold ml-0.5">개</span>
                      </p>
                      <p className="text-[11px] font-normal text-[var(--vds-on-view3)] mt-1">
                        즐겨찾기 {favoriteCount}개
                      </p>
                    </div>
                  </div>

                  {/* 3. 링크당 평균 클릭수 */}
                  <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3.5 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[12px] font-medium text-[var(--vds-on-view2)]">
                        평균 클릭수
                      </span>
                      <span className="w-7 h-7 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] flex items-center justify-center shrink-0">
                        <TrendingUp className="w-3.5 h-3.5 text-[var(--vds-success)]" />
                      </span>
                    </div>
                    <div>
                      <p className="text-[22px] font-extrabold text-[var(--vds-on-view1)] tracking-tight leading-tight">
                        {averageClicks}
                        <span className="text-[13px] font-bold ml-0.5">회</span>
                      </p>
                      <p className="text-[11px] font-normal text-[var(--vds-on-view3)] mt-1">
                        링크 1개당 평균
                      </p>
                    </div>
                  </div>

                  {/* 4. 최다 클릭 링크 또는 프로필 공감 */}
                  <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3.5 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[12px] font-medium text-[var(--vds-on-view2)]">
                        최고 인기 링크
                      </span>
                      <span className="w-7 h-7 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] flex items-center justify-center shrink-0">
                        <Award className="w-3.5 h-3.5 text-[var(--vds-warning)]" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[22px] font-extrabold text-[var(--vds-on-view1)] tracking-tight leading-tight">
                        {(topLink?.clicks ?? 0).toLocaleString()}
                        <span className="text-[13px] font-bold ml-0.5">회</span>
                      </p>
                      <p
                        className="text-[11px] font-normal text-[var(--vds-on-view3)] mt-1 truncate"
                        title={topLink?.title || '없음'}
                      >
                        {topLink ? topLink.title : '등록된 링크 없음'}
                      </p>
                    </div>
                  </div>
                </section>

                {/* 프로필 공감 배너 (공감 버튼 활성화 시 표시) */}
                {userProfile?.showCheerButton && (
                  <section className="bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] rounded-[12px] px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[13px] text-[var(--vds-on-view2)] font-medium min-w-0">
                      <Heart className="w-4 h-4 text-[var(--vds-primary)] fill-current shrink-0" />
                      <span className="truncate">
                        프로필 공감 버튼 ({userProfile.cheerButtonLabel || '응원하기'}) 누적
                      </span>
                    </div>
                    <span className="text-[14px] font-bold text-[var(--vds-on-view1)] shrink-0 font-mono">
                      {(userProfile.cheerCount ?? 0).toLocaleString()}회
                    </span>
                  </section>
                )}

                {links.length === 0 ? (
                  <section className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-8 text-center space-y-3">
                    <Globe className="w-8 h-8 text-[var(--vds-on-view3)] mx-auto" />
                    <div className="space-y-1">
                      <h2 className="text-[15px] font-bold text-[var(--vds-on-view1)]">
                        아직 등록된 링크가 없습니다
                      </h2>
                      <p className="text-[13px] font-normal text-[var(--vds-on-view2)]">
                        링크를 추가하면 링크별 클릭 추이와 카테고리 분포를 차트로 확인할 수 있습니다.
                      </p>
                    </div>
                    <Link
                      href="/"
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[8px] text-[13px] font-bold transition-colors break-keep text-center leading-snug"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>링크 등록하러 가기</span>
                    </Link>
                  </section>
                ) : (
                  <>
                    {/* shadcn 차트 섹션 */}
                    <section aria-label="클릭 통계 차트">
                      <StatsCharts
                        links={links}
                        totalClicks={totalClicks}
                        selectedCategory={selectedCategory}
                      />
                    </section>

                    {/* 링크별 상세 성과 테이블 (Wireframe S-05: Surface 2 + outline1 행 구분 + Primary 프로그레스 바) */}
                    <section className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] overflow-hidden">
                      <div className="px-4 py-3.5 border-b border-[var(--vds-outline1)] flex items-center justify-between gap-2">
                        <div>
                          <h2 className="text-[15px] font-bold text-[var(--vds-on-view1)]">
                            링크별 상세 성과
                          </h2>
                          <p className="text-[12px] font-normal text-[var(--vds-on-view2)]">
                            전체 클릭수({totalClicks.toLocaleString()}회) 대비 기여도 순위
                          </p>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view2)]">
                          {filteredRankedLinks.length}개 링크
                        </span>
                      </div>

                      <div className="divide-y divide-[var(--vds-outline1)]">
                        {filteredRankedLinks.map((link, index) => {
                          const clicks = link.clicks ?? 0;
                          const share =
                            totalClicks > 0
                              ? Math.round((clicks / totalClicks) * 1000) / 10
                              : 0;
                          const isTopRank = index === 0 && clicks > 0;

                          return (
                            <div
                              key={link.id}
                              className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--vds-surface1)] transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                {/* 순위 */}
                                <span
                                  className={`w-7 h-7 rounded-[8px] text-[12px] font-bold flex items-center justify-center shrink-0 ${
                                    isTopRank
                                      ? 'bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] border border-[var(--vds-primary)]/30'
                                      : 'bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] border border-[var(--vds-outline1)]'
                                  }`}
                                >
                                  {index + 1}
                                </span>

                                {/* 파비콘 */}
                                <div className="w-8 h-8 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] flex items-center justify-center shrink-0 overflow-hidden p-1">
                                  {link.favicon ? (
                                    <img
                                      src={link.favicon}
                                      alt={link.title}
                                      className="w-full h-full object-contain"
                                      onError={(e) => {
                                        (
                                          e.currentTarget as HTMLImageElement
                                        ).style.display = 'none';
                                      }}
                                    />
                                  ) : (
                                    <Globe className="w-4 h-4 text-[var(--vds-primary)]" />
                                  )}
                                </div>

                                {/* 제목 + 카테고리 + 프로그레스 바 */}
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-[13px] font-bold text-[var(--vds-on-view1)] truncate">
                                      {link.title}
                                    </span>
                                    {link.isFavorite && (
                                      <Star className="w-3 h-3 text-[var(--vds-warning)] fill-current shrink-0" />
                                    )}
                                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view2)] shrink-0">
                                      {link.category}
                                    </span>
                                  </div>

                                  <div className="w-full h-1.5 rounded-full bg-[var(--vds-surface1)] overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[var(--vds-primary)] transition-all duration-300"
                                      style={{
                                        width: `${Math.min(100, Math.max(clicks > 0 ? 2 : 0, share))}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* 클릭수 + 비중 + 바로가기 */}
                              <div className="flex items-center gap-2.5 shrink-0">
                                <div className="text-right font-mono">
                                  <p className="text-[13px] font-bold text-[var(--vds-on-view1)]">
                                    {clicks.toLocaleString()}회
                                  </p>
                                  <p className="text-[11px] font-normal text-[var(--vds-on-view3)]">
                                    {share}%
                                  </p>
                                </div>
                                <a
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${link.title} 열기`}
                                  title={link.url}
                                  className="min-h-[36px] min-w-[36px] rounded-[8px] border border-[var(--vds-outline1)] bg-[var(--vds-surface1)] hover:border-[var(--vds-primary)] text-[var(--vds-on-view2)] hover:text-[var(--vds-primary)] flex items-center justify-center transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="w-full text-center pt-8 pb-4 mt-auto">
          <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[12px] font-medium text-[var(--vds-on-view2)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--vds-primary)]" />
            <span>
              Made with{' '}
              <strong className="font-bold text-[var(--vds-on-view1)]">
                마이링크 (MyLink)
              </strong>
            </span>
          </div>
          <p className="text-[11px] font-normal text-[var(--vds-on-view3)] mt-2">
            © {new Date().getFullYear()} 김태엽 (Taeyeob Gim) • All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
