'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Heart,
  Layers,
  Loader2,
  Lock,
  Mail,
  Pencil,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { isLinkAuxClick } from '../lib/links';
import { formatDDayBadgeText } from '../lib/profile';
import {
  useIncrementClicksMutation,
  useLinksQuery,
  useProfileByDisplayNameQuery,
  useProfileQuery,
  useToggleCheerMutation,
} from '../hooks/useMyLinkQueries';
import AppHeader from './AppHeader';
import LinkClickBadge from './LinkClickBadge';
import ProfileEditModal, { ProfileEditFocusField } from './ProfileEditModal';

function GithubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function formatCreatedAt(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}.${month}.${day} ${hours}:${minutes}`;
  } catch {
    return '';
  }
}

export default function PublicProfileClient({
  displayName,
}: {
  displayName: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isDark, setIsDark] = useState(true);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthActionLoading, setIsAuthActionLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [isCheered, setIsCheered] = useState(false);

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileFocusField, setProfileFocusField] =
    useState<ProfileEditFocusField>('displayName');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setIsDark(document.documentElement.classList.contains('dark'));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setAuthUser(currentUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const authUid = authUser?.uid ?? null;
  const { data: authUserProfile = null } = useProfileQuery(authUid, authUser);
  const authFallbackDisplayName =
    authUser?.displayName?.trim() || authUser?.email?.split('@')[0] || '사용자';
  const authUserDisplayName =
    authUserProfile?.displayName?.trim() || authFallbackDisplayName;
  const authUserPhotoURL = authUserProfile
    ? authUserProfile.photoURL
    : authUser?.photoURL || '';

  // displayName으로 사용자 프로필 조회
  const {
    data: profile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useProfileByDisplayNameQuery(displayName, !isAuthLoading);

  const targetUid = profile?.uid ?? null;
  const isOwner = !!authUid && !!targetUid && authUid === targetUid;

  // 조회된 userId 기반 링크 목록 조회: users/{userId}/links
  const {
    data: links = [],
    isLoading: isLinksLoading,
    isFetching: isRefreshingLinks,
    error: linksError,
    refetch: refetchLinks,
  } = useLinksQuery(targetUid);

  const incrementClicksMutation = useIncrementClicksMutation(targetUid);
  const toggleCheerMutation = useToggleCheerMutation(
    targetUid,
    profile?.displayName || displayName
  );

  // username(displayName)에 해당하는 유저가 없으면 404 페이지로 이동
  if (!isAuthLoading && !isProfileLoading && !profileError && profile === null) {
    notFound();
  }

  useEffect(() => {
    setAvatarError(false);
  }, [profile?.photoURL]);

  useEffect(() => {
    if (!targetUid || typeof window === 'undefined') {
      setIsCheered(false);
      return;
    }
    setIsCheered(
      window.localStorage.getItem(`mylink_cheered_${targetUid}`) === '1'
    );
  }, [targetUid]);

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

  const handleGoogleLogin = async () => {
    setIsAuthActionLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const name =
        result.user.displayName?.trim() ||
        result.user.email?.split('@')[0] ||
        '사용자';
      showToast(`${name}님, 환영합니다!`);
    } catch (error: any) {
      if (
        error?.code === 'auth/popup-closed-by-user' ||
        error?.code === 'auth/cancelled-popup-request'
      ) {
        return;
      }
      showToast(
        `로그인 실패: ${error?.message || 'Google 로그인 중 오류가 발생했습니다.'}`
      );
    } finally {
      setIsAuthActionLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsAuthActionLoading(true);
    try {
      await signOut(auth);
      queryClient.clear();
      showToast('로그아웃되었습니다.');
    } catch (error: any) {
      showToast(`로그아웃 실패: ${error?.message || '오류가 발생했습니다.'}`);
    } finally {
      setIsAuthActionLoading(false);
    }
  };

  const handleShareProfile = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      showToast('프로필 공유 링크가 복사되었습니다.');
    }
  };

  const openProfileModal = (field: ProfileEditFocusField = 'displayName') => {
    if (!isOwner) return;
    setProfileFocusField(field);
    setIsProfileModalOpen(true);
  };

  const handleCheerToggle = () => {
    if (!targetUid) return;
    const nextCheered = !isCheered;
    setIsCheered(nextCheered);
    if (typeof window !== 'undefined') {
      if (nextCheered) {
        window.localStorage.setItem(`mylink_cheered_${targetUid}`, '1');
      } else {
        window.localStorage.removeItem(`mylink_cheered_${targetUid}`);
      }
    }
    toggleCheerMutation.mutate(nextCheered ? 1 : -1, {
      onError: () => {
        setIsCheered(!nextCheered);
        if (typeof window !== 'undefined') {
          if (!nextCheered) {
            window.localStorage.setItem(`mylink_cheered_${targetUid}`, '1');
          } else {
            window.localStorage.removeItem(`mylink_cheered_${targetUid}`);
          }
        }
        showToast('공감 반영 중 오류가 발생했습니다.');
      },
    });
    if (nextCheered && profile?.cheerButtonLabel) {
      showToast(`${profile.displayName}님에게 공감을 남겼습니다!`);
    }
  };

  const handleCopy = (url: string, id: number | string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(url);
      setCopiedId(id);
      showToast('링크가 복사되었습니다.');
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleLinkClick = (id: number | string) => {
    if (typeof id === 'string' && targetUid) {
      incrementClicksMutation.mutate(id, {
        onError: (error) => {
          console.warn(`Failed to increment clicks for link ${id}:`, error);
        },
      });
    }
  };

  const categories = useMemo(() => {
    const list = Array.from(new Set(links.map((item) => item.category)));
    return ['전체', ...list];
  }, [links]);

  const filteredLinks = useMemo(() => {
    return links.filter((link) => {
      const matchSearch =
        link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.tags.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchCategory =
        selectedCategory === '전체' || link.category === selectedCategory;

      const matchFavorite = showOnlyFavorites ? link.isFavorite : true;

      return matchSearch && matchCategory && matchFavorite;
    });
  }, [links, searchQuery, selectedCategory, showOnlyFavorites]);

  const totalClicks = useMemo(() => {
    return links.reduce((acc, curr) => acc + (curr.clicks || 0), 0);
  }, [links]);

  const profilePermissionError =
    (profileError as any)?.code === 'permission-denied';

  return (
    <main className="min-h-screen bg-[var(--vds-bg)] text-[var(--vds-on-view1)] antialiased flex flex-col items-center transition-colors">
      {toastMessage && (
        <div className="fixed top-5 z-50 bg-[var(--vds-inverse-surface)] text-[var(--vds-on-inverse-surface)] px-4 py-2.5 rounded-full text-[13px] font-medium flex items-center gap-2 border border-[var(--vds-outline2)]">
          <CheckCircle2 className="w-4 h-4 text-[var(--vds-primary)] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <AppHeader
        user={authUser}
        isAuthLoading={isAuthLoading}
        isAuthActionLoading={isAuthActionLoading}
        userDisplayName={authUserDisplayName}
        userPhotoURL={authUserPhotoURL}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onShare={handleShareProfile}
        onLogin={handleGoogleLogin}
        onLogout={handleLogout}
        onEditProfile={
          isOwner ? () => openProfileModal('displayName') : undefined
        }
      />

      <div className="w-full max-w-md px-4 pt-6 pb-10 flex-1 flex flex-col items-center">
        {isAuthLoading || isProfileLoading ? (
          <section className="w-full py-12 flex flex-col items-center justify-center bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-8 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--vds-primary)] mb-2.5" />
            <p className="text-[13px] font-medium text-[var(--vds-on-view2)]">
              <strong className="font-bold text-[var(--vds-on-view1)]">
                {displayName}
              </strong>
              님의 페이지를 불러오는 중입니다...
            </p>
          </section>
        ) : profileError ? (
          <section className="w-full bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-[12px] bg-[var(--vds-error-container)] text-[var(--vds-error)] flex items-center justify-center mx-auto">
              {profilePermissionError ? (
                <Lock className="w-5 h-5" />
              ) : (
                <ShieldAlert className="w-5 h-5" />
              )}
            </div>
            <div className="space-y-1.5">
              <h1 className="text-[18px] font-extrabold text-[var(--vds-on-view1)]">
                {profilePermissionError
                  ? '프로필 조회 권한이 필요합니다'
                  : '프로필을 불러오지 못했습니다'}
              </h1>
              <p className="text-[13px] text-[var(--vds-on-view2)] leading-[1.4]">
                {profilePermissionError
                  ? '현재 Firestore 보안 규칙으로 비로그인 조회가 제한되어 있습니다. 로그인 후 다시 확인해 주세요.'
                  : profileError.message || '잠시 후 다시 시도해 주세요.'}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {!authUser && profilePermissionError && (
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isAuthActionLoading}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[8px] text-[14px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Google로 로그인
                </button>
              )}
              <Link
                href="/"
                className="w-full min-h-[44px] inline-flex items-center justify-center px-4 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[13px] font-bold text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] transition-colors"
              >
                홈으로 돌아가기
              </Link>
            </div>
          </section>
        ) : profile ? (
          <>
            {/* 상단 프로필 영역 */}
            <header className="w-full text-center flex flex-col items-center pb-6">
              <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--vds-primary-container)] border border-[var(--vds-outline1)] rounded-full text-[12px] font-bold text-[var(--vds-on-view-primary)]">
                  /{profile.displayName}
                </span>
                {profile.showDDayBadge &&
                  profile.dDayLabel &&
                  formatDDayBadgeText(profile.dDayDate) && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--vds-primary-container)] border border-[var(--vds-outline1)] rounded-full text-[12px] font-bold text-[var(--vds-on-view-primary)]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {profile.dDayLabel}{' '}
                        {formatDDayBadgeText(profile.dDayDate)} (
                        {profile.dDayDate.replace(/-/g, '.')})
                      </span>
                    </span>
                  )}
              </div>

              {/* 아바타 */}
              <div className="relative mb-3">
                {isOwner ? (
                  <button
                    type="button"
                    onClick={() => openProfileModal('photoURL')}
                    aria-label="프로필 사진 및 정보 수정"
                    title="터치 또는 클릭하여 프로필 사진 수정"
                    className="group relative rounded-full cursor-pointer focus:outline-none"
                  >
                    <div className="w-24 h-24 rounded-full p-[3px] bg-[var(--vds-primary)] transition-transform group-hover:scale-[1.03]">
                      <div className="relative w-full h-full rounded-full bg-[var(--vds-surface2)] flex items-center justify-center text-[22px] font-extrabold text-[var(--vds-on-view1)] tracking-wider border-2 border-[var(--vds-bg)] overflow-hidden">
                        {profile.photoURL && !avatarError ? (
                          <img
                            src={profile.photoURL}
                            alt={`${profile.displayName} 프로필`}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarError(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>
                            {profile.displayName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex flex-col items-center justify-center gap-0.5 text-white">
                          <Camera className="w-5 h-5" />
                          <span className="text-[11px] font-bold">수정</span>
                        </span>
                      </div>
                    </div>
                    <span
                      className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] group-hover:border-[var(--vds-primary)] text-[var(--vds-on-view1)] group-hover:text-[var(--vds-primary)] flex items-center justify-center transition-colors"
                      aria-hidden="true"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ) : (
                  <div className="w-24 h-24 rounded-full p-[3px] bg-[var(--vds-primary)]">
                    <div className="w-full h-full rounded-full bg-[var(--vds-surface2)] flex items-center justify-center text-[22px] font-extrabold text-[var(--vds-on-view1)] tracking-wider border-2 border-[var(--vds-bg)] overflow-hidden">
                      {profile.photoURL && !avatarError ? (
                        <img
                          src={profile.photoURL}
                          alt={`${profile.displayName} 프로필`}
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>
                          {profile.displayName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* 이름 */}
              <div className="flex items-center justify-center mb-1">
                {isOwner ? (
                  <button
                    type="button"
                    onClick={() => openProfileModal('displayName')}
                    title="터치 또는 클릭하여 이름 및 프로필 수정"
                    className="group inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-1 rounded-[10px] border border-transparent hover:border-[var(--vds-outline2)] hover:bg-[var(--vds-surface1)] transition-all cursor-pointer max-w-full"
                  >
                    <h1 className="text-[20px] font-extrabold text-[var(--vds-on-view1)] tracking-tight truncate">
                      {profile.displayName}
                    </h1>
                    <Pencil className="w-3.5 h-3.5 text-[var(--vds-on-view3)] group-hover:text-[var(--vds-primary)] transition-colors shrink-0" />
                    <span className="hidden group-hover:inline-flex items-center px-2 py-0.5 rounded-full bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] text-[11px] font-bold shrink-0">
                      수정
                    </span>
                  </button>
                ) : (
                  <h1 className="text-[20px] font-extrabold text-[var(--vds-on-view1)] tracking-tight">
                    {profile.displayName}
                  </h1>
                )}
              </div>

              {/* 프로필 타이틀 */}
              {profile.title && (
                <p className="text-[13px] font-medium text-[var(--vds-on-view2)] mb-3">
                  {profile.title}
                </p>
              )}

              {/* 선택형 반응형 지수 카드 */}
              {profile.showStatusGauge && profile.statusGaugeLabel && (
                <div className="w-full px-4 py-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] rounded-[12px] mb-3 text-left">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--vds-on-view2)] font-medium">
                      <span className="truncate">{profile.statusGaugeLabel}</span>
                      <span className="text-[var(--vds-on-view-primary)] font-bold shrink-0">
                        {profile.statusGaugeValue}%
                      </span>
                    </div>
                    <div className="w-full bg-[var(--vds-outline2)] rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[var(--vds-primary)] h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${profile.statusGaugeValue}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 소개글 */}
              {profile.bio && (
                <p className="text-[13px] leading-[1.4] text-[var(--vds-on-view2)] px-2 max-w-xs mb-4 whitespace-pre-line break-words">
                  {profile.bio}
                </p>
              )}

              {/* SNS / 연락처 / 본인 관리 버튼 */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
                {profile.websiteUrl && (
                  <a
                    href={profile.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="웹사이트 / GitHub"
                    className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-center transition-colors shrink-0"
                    title={profile.websiteUrl}
                  >
                    {profile.websiteUrl.toLowerCase().includes('github.com') ? (
                      <GithubIcon className="w-4 h-4" />
                    ) : (
                      <Globe className="w-4 h-4" />
                    )}
                  </a>
                )}
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    aria-label="Email"
                    className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-center transition-colors shrink-0"
                    title={`${profile.email}로 이메일 보내기`}
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                )}
                {profile.showCheerButton && profile.cheerButtonLabel && (
                  <button
                    type="button"
                    onClick={handleCheerToggle}
                    aria-label={profile.cheerButtonLabel}
                    className={`min-h-[44px] max-w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border text-[13px] font-bold transition-colors cursor-pointer break-keep text-center leading-snug ${
                      isCheered
                        ? 'bg-[var(--vds-primary-container)] border-[var(--vds-primary)] text-[var(--vds-on-view-primary)]'
                        : 'bg-[var(--vds-surface1)] border-[var(--vds-outline1)] text-[var(--vds-on-view1)] hover:border-[var(--vds-outline2)]'
                    }`}
                    title={profile.cheerButtonLabel}
                  >
                    <Heart
                      className={`w-4 h-4 shrink-0 ${isCheered ? 'fill-current' : ''}`}
                    />
                    <span>
                      {profile.cheerButtonLabel} {profile.cheerCount}
                    </span>
                  </button>
                )}
                {isOwner && (
                  <Link
                    href="/"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] text-[13px] font-bold transition-colors break-keep text-center leading-snug"
                  >
                    <Layers className="w-4 h-4 shrink-0" />
                    <span>내 링크 관리</span>
                  </Link>
                )}
              </div>

              {/* 통계 요약 카드 */}
              <div className="w-full grid grid-cols-2 gap-2.5">
                <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                      진열된 링크
                    </p>
                    <p className="text-[15px] font-bold text-[var(--vds-on-view1)]">
                      {links.length}개
                    </p>
                  </div>
                </div>
                <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-[12px] text-[var(--vds-on-view2)] font-medium">
                      총 누적 클릭수
                    </p>
                    <p className="text-[15px] font-bold text-[var(--vds-on-view1)]">
                      {totalClicks.toLocaleString()}회
                    </p>
                  </div>
                </div>
              </div>
            </header>

            {/* 검색 & 필터 영역 */}
            {links.length > 0 && (
              <section className="w-full mb-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[var(--vds-on-view3)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="링크 제목, 태그, 설명 검색..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full min-h-[44px] pl-10 pr-14 text-[14px] bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] transition-colors placeholder:text-[var(--vds-on-view3)]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-medium text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] cursor-pointer"
                      >
                        지우기
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => refetchLinks()}
                    title="목록 새로고침"
                    aria-label="목록 새로고침"
                    className="min-h-[44px] min-w-[44px] bg-[var(--vds-surface1)] hover:border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] border border-[var(--vds-outline1)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${
                        isRefreshingLinks
                          ? 'animate-spin text-[var(--vds-primary)]'
                          : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {categories.map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`min-h-[34px] text-[12px] px-3.5 rounded-full transition-colors cursor-pointer border ${
                          selectedCategory === cat
                            ? 'bg-[var(--vds-inverse-surface)] text-[var(--vds-on-inverse-surface)] border-transparent font-bold'
                            : 'bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] font-medium'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowOnlyFavorites((prev) => !prev)}
                    className={`min-h-[34px] text-[12px] px-3 rounded-full flex items-center gap-1 shrink-0 transition-colors cursor-pointer border ${
                      showOnlyFavorites
                        ? 'bg-[var(--vds-primary)] text-[var(--vds-on-primary)] border-transparent font-bold'
                        : 'bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] font-medium'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        showOnlyFavorites ? 'fill-current' : ''
                      }`}
                    />
                    <span>즐겨찾기</span>
                  </button>
                </div>
              </section>
            )}

            {/* 에러 Callout */}
            {linksError && (
              <div className="w-full mb-4 bg-[var(--vds-error-container)] border border-[var(--vds-error)]/30 rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-[12px] font-medium text-[var(--vds-error)]">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  {linksError.message || '링크 목록을 불러오지 못했습니다.'}
                </span>
              </div>
            )}

            {/* 링크 목록 */}
            <section className="w-full space-y-2.5 mb-8">
              {isLinksLoading ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="bg-[var(--vds-surface2)] rounded-[12px] border border-[var(--vds-outline1)] p-3.5 animate-pulse flex items-start gap-3"
                    >
                      <div className="w-10 h-10 rounded-[8px] bg-[var(--vds-surface1)] shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-[var(--vds-surface1)] rounded w-1/3" />
                        <div className="h-3 bg-[var(--vds-surface1)] rounded w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredLinks.length === 0 ? (
                <div className="bg-[var(--vds-surface1)] rounded-[12px] border border-[var(--vds-outline2)] p-8 text-center space-y-2">
                  <Globe className="w-8 h-8 text-[var(--vds-on-view3)] mx-auto" />
                  <p className="text-[14px] font-bold text-[var(--vds-on-view1)]">
                    {searchQuery || selectedCategory !== '전체' || showOnlyFavorites
                      ? '검색 조건에 맞는 링크가 없습니다.'
                      : '아직 등록된 링크가 없습니다.'}
                  </p>
                  <p className="text-[12px] text-[var(--vds-on-view2)]">
                    {isOwner &&
                    !searchQuery &&
                    selectedCategory === '전체' &&
                    !showOnlyFavorites
                      ? '내 링크 관리 페이지에서 새 링크를 추가해보세요.'
                      : '다른 검색어나 카테고리를 선택해보세요.'}
                  </p>
                </div>
              ) : (
                filteredLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleLinkClick(link.id)}
                    onAuxClick={(e) => {
                      if (isLinkAuxClick(e.button, e.target)) {
                        handleLinkClick(link.id);
                      }
                    }}
                    className="group relative block bg-[var(--vds-surface2)] hover:bg-[var(--vds-surface1)] rounded-[12px] border border-[var(--vds-outline2)] hover:border-[var(--vds-primary)] p-3.5 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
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
                          <Globe className="w-5 h-5 text-[var(--vds-primary)]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {link.isFavorite && (
                              <Star className="w-3.5 h-3.5 fill-[var(--vds-warning)] text-[var(--vds-warning)] shrink-0" />
                            )}
                            <span className="font-bold text-[var(--vds-on-view1)] text-[14px] truncate group-hover:text-[var(--vds-on-view-primary)] transition-colors">
                              {link.title}
                            </span>
                            <span className="text-[11px] font-medium bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] px-2 py-0.5 rounded-full shrink-0 border border-[var(--vds-outline1)]">
                              {link.category}
                            </span>
                          </div>
                        </div>

                        <p className="text-[13px] text-[var(--vds-on-view2)] line-clamp-1 mt-0.5 text-left">
                          {link.description || link.url}
                        </p>

                        <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-[var(--vds-outline1)] text-[12px] text-[var(--vds-on-view3)]">
                          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                            {link.createdAt && (
                              <span className="text-[11px] text-[var(--vds-on-view3)] flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3 text-[var(--vds-primary)]" />
                                <span>{formatCreatedAt(link.createdAt)}</span>
                              </span>
                            )}
                            {link.tags.map((tag) => (
                              <span
                                key={tag}
                                className="bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] text-[11px] px-2 py-0.5 rounded-full font-normal border border-[var(--vds-outline1)]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <LinkClickBadge clicks={link.clicks} />
                            <button
                              type="button"
                              onClick={(e) => handleCopy(link.url, link.id, e)}
                              className="text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] p-1 rounded-[8px] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer"
                              title="URL 복사"
                            >
                              {copiedId === link.id ? (
                                <Check className="w-3.5 h-3.5 text-[var(--vds-success)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <ExternalLink className="w-3.5 h-3.5 text-[var(--vds-on-view3)] group-hover:text-[var(--vds-primary)] transition-colors" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                ))
              )}
            </section>
          </>
        ) : null}
      </div>

      {/* Footer */}
      <footer className="w-full max-w-md px-4 text-center pb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[12px] font-medium text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--vds-primary)]" />
          <span>
            Made with{' '}
            <strong className="font-bold text-[var(--vds-on-view1)]">
              마이링크 (MyLink)
            </strong>
          </span>
        </Link>
      </footer>

      {isOwner && authUser && profile && (
        <ProfileEditModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          user={authUser}
          currentProfile={profile}
          fallbackDisplayName={authFallbackDisplayName}
          initialFocusField={profileFocusField}
          onProfileUpdated={(updatedDisplayName) => {
            setAvatarError(false);
            showToast('프로필이 수정되었습니다.');
            if (
              updatedDisplayName &&
              updatedDisplayName.trim().toLowerCase() !==
                displayName.trim().toLowerCase()
            ) {
              router.replace(`/${encodeURIComponent(updatedDisplayName.trim())}`);
            }
          }}
          onProfileUpdateError={(message) => {
            setAvatarError(false);
            showToast(`수정 실패 (원상 복구됨): ${message}`);
          }}
        />
      )}
    </main>
  );
}
