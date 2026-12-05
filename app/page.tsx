'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  ExternalLink,
  Copy,
  Check,
  Star,
  Share2,
  Sparkles,
  TrendingUp,
  Globe,
  Layers,
  Mail,
  Heart,
  Calendar,
  Clock,
  ShieldAlert,
  Plus,
  X,
  Database,
  Trash2,
  Loader2,
  FolderPlus,
  RefreshCw,
  Pencil,
  Sun,
  Moon,
  CheckCircle2,
  LogOut,
  Camera,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { PROFILE_INFO, LinkItem } from '../data/links';
import { auth, googleProvider } from '../lib/firebase';
import {
  addLinkToFirestore,
  getUserLinks,
  incrementLinkClicks,
  toggleLinkFavoriteInFirestore,
  updateLinkInFirestore,
  deleteLinkFromFirestore,
  seedDummyLinksToFirestore,
  getLinksCollectionPath,
} from '../lib/links';
import { getUserProfile, UserProfile } from '../lib/profile';
import ProfileEditModal, {
  ProfileEditFocusField,
} from '../components/ProfileEditModal';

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

export default function MyLinkPage() {
  const router = useRouter();

  // 테마 (다크/라이트 모드)
  const [isDark, setIsDark] = useState<boolean>(true);

  // Firebase Auth 상태
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isAuthActionLoading, setIsAuthActionLoading] = useState<boolean>(false);

  const currentUid = user?.uid ?? null;
  const currentCollectionPath = getLinksCollectionPath(currentUid);

  // 사용자 프로필 상태 (Firestore users/{uid})
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [profileFocusField, setProfileFocusField] =
    useState<ProfileEditFocusField>('displayName');
  const [avatarError, setAvatarError] = useState<boolean>(false);

  const fallbackDisplayName =
    user?.displayName?.trim() || user?.email?.split('@')[0] || '사용자';
  const userDisplayName =
    userProfile?.displayName?.trim() || fallbackDisplayName;
  const userPhotoURL = userProfile
    ? userProfile.photoURL
    : user?.photoURL || '';

  const displayProfileName = user ? userDisplayName : PROFILE_INFO.name;
  const displayProfileTitle = userProfile
    ? userProfile.title
    : PROFILE_INFO.title;
  const displayProfileBio = userProfile ? userProfile.bio : PROFILE_INFO.bio;
  const displayProfileWebsite = userProfile
    ? userProfile.websiteUrl
    : PROFILE_INFO.socials.github;
  const displayProfileEmail = user?.email || PROFILE_INFO.socials.email;

  const openProfileModal = (field: ProfileEditFocusField = 'displayName') => {
    if (!user) return;
    setProfileFocusField(field);
    setIsProfileModalOpen(true);
  };

  // Firestore 데이터 및 로딩/에러 상태
  const [firestoreLinks, setFirestoreLinks] = useState<LinkItem[]>([]);
  const [isFirestoreLoading, setIsFirestoreLoading] = useState<boolean>(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 전역 D-Day 및 응원 하트
  const [dDay, setDDay] = useState<string>('D-계산중');
  const [likes, setLikes] = useState<number>(142);
  const [isLiked, setIsLiked] = useState<boolean>(false);

  // 새 링크 추가 모달 상태
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState('개발');
  const [newDescription, setNewDescription] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newIsFavorite, setNewIsFavorite] = useState(false);

  // 인라인 링크 수정 상태
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editCategory, setEditCategory] = useState('개발');
  const [editDescription, setEditDescription] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editIsFavorite, setEditIsFavorite] = useState(false);

  // 삭제 확인 모달 상태
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 테마 토글 동기화
  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
      }
      return next;
    });
  };

  // 0. Firebase Auth 상태 감지 (onAuthStateChanged)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 1. Firestore (users/{user.uid}/links) 링크 불러오기
  const loadLinks = async (
    showLoadingSpinner = true,
    targetUid: string | null = currentUid
  ) => {
    if (!targetUid) {
      setFirestoreLinks([]);
      setIsFirestoreLoading(false);
      return;
    }
    if (showLoadingSpinner) {
      setIsFirestoreLoading(true);
    }
    setFirestoreError(null);
    try {
      const items = await getUserLinks(targetUid);
      setFirestoreLinks(items);
    } catch (error: any) {
      console.error('Firestore load links error:', error);
      setFirestoreError(error.message || 'Firestore에서 데이터를 불러오지 못했습니다.');
    } finally {
      setIsFirestoreLoading(false);
    }
  };

  // 1-1. Firestore (users/{user.uid}) 프로필 불러오기
  const loadUserProfile = async (targetUid: string | null = currentUid) => {
    if (!targetUid) {
      setUserProfile(null);
      return;
    }
    try {
      const profile = await getUserProfile(targetUid);
      setUserProfile(profile);
      setAvatarError(false);
    } catch (error) {
      console.warn('Firestore load user profile warning:', error);
    }
  };

  useEffect(() => {
    if (isAuthLoading) return;
    setEditingId(null);
    setDeleteTarget(null);
    setIsAddModalOpen(false);
    setIsProfileModalOpen(false);
    setSelectedCategory('전체');
    setSearchQuery('');
    setShowOnlyFavorites(false);
    if (!currentUid) {
      setFirestoreLinks([]);
      setUserProfile(null);
      setFirestoreError(null);
      setIsFirestoreLoading(false);
      router.replace('/login');
      return;
    }
    loadLinks(true, currentUid);
    loadUserProfile(currentUid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUid, isAuthLoading, router]);

  // 2. 2027년 2월 10일 전역 예정일 계산
  useEffect(() => {
    const targetDate = new Date(PROFILE_INFO.targetDate);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      setDDay(`D-${diffDays}`);
    } else if (diffDays === 0) {
      setDDay('D-DAY (전역을 축하합니다!)');
    } else {
      setDDay(`전역 +${Math.abs(diffDays)}일`);
    }
  }, []);

  // 3. 링크 목록: Firestore (users/anonymous/links) 데이터 사용
  const links = useMemo(() => {
    return firestoreLinks;
  }, [firestoreLinks]);

  // 카테고리 목록 추출
  const categories = useMemo(() => {
    const list = Array.from(new Set(links.map((item) => item.category)));
    return ['전체', ...list];
  }, [links]);

  // 검색 및 필터링된 링크 목록
  const filteredLinks = useMemo(() => {
    return links.filter((link) => {
      const matchSearch =
        link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory =
        selectedCategory === '전체' || link.category === selectedCategory;

      const matchFavorite = showOnlyFavorites ? link.isFavorite : true;

      return matchSearch && matchCategory && matchFavorite;
    });
  }, [links, searchQuery, selectedCategory, showOnlyFavorites]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  const handleLike = () => {
    if (!isLiked) {
      setLikes((prev) => prev + 1);
      setIsLiked(true);
      showToast(`${displayProfileName}님에게 전역 응원 하트가 전송되었습니다! (+1)`);
    } else {
      setLikes((prev) => prev - 1);
      setIsLiked(false);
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

  const handleShareProfile = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      showToast('프로필 공유 링크가 복사되었습니다.');
    }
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
      console.error('Google login error:', error);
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
      showToast('로그아웃되었습니다.');
    } catch (error: any) {
      console.error('Logout error:', error);
      showToast(`로그아웃 실패: ${error?.message || '오류가 발생했습니다.'}`);
    } finally {
      setIsAuthActionLoading(false);
    }
  };

  // 링크 클릭 핸들러 (Firestore DB clicks 카운트 증가)
  const handleLinkClick = (id: number | string) => {
    if (typeof id === 'string' && currentUid) {
      incrementLinkClicks(id, currentUid);
    }
    setFirestoreLinks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, clicks: (item.clicks || 0) + 1 } : item
      )
    );
  };

  // 즐겨찾기 토글
  const toggleFavorite = (id: number | string, currentFavorite: boolean, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof id === 'string' && currentUid) {
      toggleLinkFavoriteInFirestore(id, currentFavorite, currentUid);
    }
    setFirestoreLinks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  // 공통 입력 검증 및 태그 파싱 헬퍼 (추가/수정 동일 적용)
  const validateLinkInput = (title: string, url: string): string | null => {
    if (!title.trim()) {
      return '링크 제목을 입력해주세요.';
    }
    if (!url.trim()) {
      return '링크 URL 주소를 입력해주세요.';
    }
    return null;
  };

  const parseTagsInput = (rawTags: string): string[] => {
    return rawTags
      ? rawTags
          .split(/[,#\s]+/)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];
  };

  // 인라인 수정 시작 핸들러
  const startEditingLink = (link: LinkItem, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
    setEditCategory(link.category || '기타');
    setEditDescription(link.description || '');
    setEditTags(link.tags ? link.tags.join(', ') : '');
    setEditIsFavorite(!!link.isFavorite);
  };

  // 인라인 수정 취소 핸들러
  const cancelEditingLink = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setEditingId(null);
  };

  // 인라인 링크 수정 제출 핸들러 (Firestore: users/anonymous/links 업데이트 및 목록 갱신)
  const handleEditLinkSubmit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const validationError = validateLinkInput(editTitle, editUrl);
    if (validationError) {
      showToast(validationError);
      return;
    }

    setIsUpdating(true);
    try {
      await updateLinkInFirestore(
        id,
        {
          title: editTitle,
          url: editUrl,
          category: editCategory,
          description: editDescription,
          tags: parseTagsInput(editTags),
          isFavorite: editIsFavorite,
        },
        currentUid
      );

      await loadLinks(false);
      setEditingId(null);
      showToast('링크가 수정되었습니다.');
    } catch (error: any) {
      console.error('Failed to update link in Firestore:', error);
      showToast(`수정 오류: ${error?.message || 'Firestore 수정에 실패했습니다.'}`);
    } finally {
      setIsUpdating(false);
    }
  };

  // 삭제 확인 모달 열기 핸들러
  const openDeleteModal = (id: string, title: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget({ id, title });
  };

  // 삭제 확인 모달에서 최종 삭제 실행 핸들러 (Firestore 연동)
  const confirmDeleteLink = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      await deleteLinkFromFirestore(deleteTarget.id, currentUid);
      if (editingId === deleteTarget.id) {
        setEditingId(null);
      }
      await loadLinks(false);
      setDeleteTarget(null);
      showToast('링크가 삭제되었습니다.');
    } catch (err: any) {
      showToast(`삭제 실패: ${err?.message || '오류 발생'}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // 새 링크 추가 제출 핸들러 (Firestore: users/anonymous/links 저장 및 목록 갱신)
  const handleAddLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateLinkInput(newTitle, newUrl);
    if (validationError) {
      showToast(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      await addLinkToFirestore(
        {
          title: newTitle,
          url: newUrl,
          category: newCategory,
          description: newDescription,
          tags: parseTagsInput(newTags),
          isFavorite: newIsFavorite,
        },
        currentUid
      );

      await loadLinks(false);

      showToast('새 링크가 저장되었습니다.');
      setNewTitle('');
      setNewUrl('');
      setNewDescription('');
      setNewCategory('개발');
      setNewTags('');
      setNewIsFavorite(false);
      setIsAddModalOpen(false);
    } catch (error: any) {
      console.error('Failed to add link to Firestore:', error);
      showToast(`저장 오류: ${error?.message || 'Firestore 저장에 실패했습니다.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 기존 더미 데이터 Firestore로 일괄 시딩
  const handleSeedDummyData = async () => {
    if (!currentUid) {
      showToast('로그인 후 이용할 수 있습니다.');
      return;
    }
    if (!confirm(`샘플 링크 6개를 Firestore(${currentCollectionPath})로 등록하시겠습니까?`)) return;
    setIsSeeding(true);
    try {
      const count = await seedDummyLinksToFirestore(currentUid);
      await loadLinks(false, currentUid);
      showToast(`${count}개의 링크가 등록되었습니다.`);
    } catch (err: any) {
      showToast(`등록 실패: ${err?.message || '오류 발생'}`);
    } finally {
      setIsSeeding(false);
    }
  };

  const totalClicks = useMemo(() => {
    return links.reduce((acc, curr) => acc + (curr.clicks || 0), 0);
  }, [links]);

  return (
    <main className="min-h-screen bg-[var(--vds-bg)] text-[var(--vds-on-view1)] antialiased flex flex-col items-center transition-colors">
      {/* Toast: 짙은 잉크 표면 Pill 캡슐 */}
      {toastMessage && (
        <div className="fixed top-5 z-50 bg-[var(--vds-inverse-surface)] text-[var(--vds-on-inverse-surface)] px-4 py-2.5 rounded-full text-[13px] font-medium flex items-center gap-2 border border-[var(--vds-outline2)]">
          <CheckCircle2 className="w-4 h-4 text-[var(--vds-primary)] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TopBar */}
      <nav className="w-full border-b border-[var(--vds-outline1)] bg-[var(--vds-bg)] sticky top-0 z-30">
        <div className="w-full max-w-md mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[var(--vds-primary)] shrink-0" />
            <span className="text-[15px] font-extrabold tracking-tight text-[var(--vds-on-view1)] whitespace-nowrap">
              마이링크
            </span>
            <span className="hidden sm:inline text-[12px] font-medium text-[var(--vds-on-view3)] truncate">
              {PROFILE_INFO.handle}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {isAuthLoading ? (
              <div className="min-h-[36px] px-2.5 rounded-[8px] border border-[var(--vds-outline1)] bg-[var(--vds-surface1)] inline-flex items-center justify-center">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--vds-on-view3)]" />
              </div>
            ) : user ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openProfileModal('displayName')}
                  className="group min-h-[36px] px-2 rounded-[8px] border border-transparent hover:border-[var(--vds-outline2)] hover:bg-[var(--vds-surface1)] text-[12px] font-bold text-[var(--vds-on-view1)] inline-flex items-center gap-1 max-w-[116px] transition-colors cursor-pointer"
                  title="프로필 수정"
                >
                  <span className="truncate">{userDisplayName}님</span>
                  <Pencil className="w-3 h-3 text-[var(--vds-on-view3)] group-hover:text-[var(--vds-primary)] shrink-0 transition-colors" />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isAuthActionLoading}
                  className="min-h-[36px] px-2.5 rounded-[8px] border border-[var(--vds-outline2)] bg-[var(--vds-surface1)] text-[12px] font-bold text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] inline-flex items-center gap-1 transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
                >
                  {isAuthActionLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LogOut className="w-3.5 h-3.5" />
                  )}
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLogin}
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
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="테마 전환"
              title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="min-h-[36px] min-w-[36px] px-2 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleShareProfile}
              aria-label="프로필 공유"
              title="프로필 공유"
              className="min-h-[36px] px-2.5 rounded-[8px] border border-[var(--vds-outline2)] text-[12px] font-bold text-[var(--vds-on-view1)] hover:bg-[var(--vds-surface1)] inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">공유</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container: 모바일 퍼스트 중앙 정렬 */}
      <div className="w-full max-w-md px-4 pt-6 pb-10 flex flex-col items-center">
        {/* 상단 프로필 영역 */}
        <header className="w-full text-center flex flex-col items-center pb-6">
          {/* D-Day 뱃지 (Primary Container 틴트) */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--vds-primary-container)] border border-[var(--vds-outline1)] rounded-full text-[12px] font-bold text-[var(--vds-on-view-primary)] mb-4">
            <Calendar className="w-3.5 h-3.5" />
            <span>전역 예정 {dDay} (2027.02.10)</span>
          </div>

          {/* 프로필 아바타 (원형 1:1 + Primary 링, 터치/호버 시 수정) */}
          <div className="relative mb-3">
            {user ? (
              <button
                type="button"
                onClick={() => openProfileModal('photoURL')}
                aria-label="프로필 사진 및 정보 수정"
                title="터치 또는 클릭하여 프로필 사진 수정"
                className="group relative rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vds-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--vds-bg)]"
              >
                <div className="w-24 h-24 rounded-full p-[3px] bg-[var(--vds-primary)] transition-transform group-hover:scale-[1.03]">
                  <div className="relative w-full h-full rounded-full bg-[var(--vds-surface2)] flex items-center justify-center text-[22px] font-extrabold text-[var(--vds-on-view1)] tracking-wider border-2 border-[var(--vds-bg)] overflow-hidden">
                    {userPhotoURL && !avatarError ? (
                      <img
                        src={userPhotoURL}
                        alt={`${displayProfileName} 프로필`}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{displayProfileName.slice(0, 2).toUpperCase()}</span>
                    )}
                    {/* 커서 호버 / 포커스 시 수정 오버레이 */}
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
              <div className="relative">
                <div className="w-24 h-24 rounded-full p-[3px] bg-[var(--vds-primary)]">
                  <div className="w-full h-full rounded-full bg-[var(--vds-surface2)] flex items-center justify-center text-[22px] font-extrabold text-[var(--vds-on-view1)] tracking-wider border-2 border-[var(--vds-bg)]">
                    태엽
                  </div>
                </div>
                <span
                  className="absolute bottom-1 right-1 bg-[var(--vds-success)] w-4 h-4 rounded-full border-2 border-[var(--vds-bg)]"
                  title="복무 중 활성"
                />
              </div>
            )}
          </div>

          {/* 이름 (터치/호버 시 수정) */}
          <div className="flex items-center justify-center mb-1">
            {user ? (
              <button
                type="button"
                onClick={() => openProfileModal('displayName')}
                title="터치 또는 클릭하여 이름 및 프로필 수정"
                className="group inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-1 rounded-[10px] border border-transparent hover:border-[var(--vds-outline2)] hover:bg-[var(--vds-surface1)] focus-visible:outline-none focus-visible:border-[var(--vds-primary)] transition-all cursor-pointer max-w-full"
              >
                <h1 className="text-[20px] font-extrabold text-[var(--vds-on-view1)] tracking-tight truncate">
                  {displayProfileName}
                </h1>
                <Pencil className="w-3.5 h-3.5 text-[var(--vds-on-view3)] group-hover:text-[var(--vds-primary)] transition-colors shrink-0" />
                <span className="hidden group-hover:inline-flex group-focus-visible:inline-flex items-center px-2 py-0.5 rounded-full bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] text-[11px] font-bold shrink-0">
                  수정
                </span>
              </button>
            ) : (
              <h1 className="text-[20px] font-extrabold text-[var(--vds-on-view1)] tracking-tight">
                {displayProfileName}
              </h1>
            )}
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => openProfileModal('title')}
              title="터치 또는 클릭하여 타이틀 수정"
              className="group inline-flex items-center gap-1 px-2.5 py-1 mb-2.5 rounded-[8px] border border-transparent hover:border-[var(--vds-outline1)] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer"
            >
              <span
                className={`text-[13px] font-medium ${
                  displayProfileTitle
                    ? 'text-[var(--vds-on-view2)]'
                    : 'text-[var(--vds-on-view3)]'
                }`}
              >
                {displayProfileTitle || '프로필 타이틀 추가...'}
              </span>
              <Pencil className="w-3 h-3 text-[var(--vds-on-view3)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shrink-0" />
            </button>
          ) : (
            <p className="text-[13px] font-medium text-[var(--vds-on-view2)] mb-3">
              {displayProfileTitle}
            </p>
          )}

          {/* 슬로건 Callout 카드 */}
          <div className="w-full px-4 py-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] rounded-[12px] mb-3 text-center">
            <p className="text-[16px] font-extrabold text-[var(--vds-on-view-primary)] tracking-tight">
              “{PROFILE_INFO.slogan}”
            </p>
            <div className="mt-2.5 space-y-1.5 text-left">
              <div className="flex justify-between text-[12px] text-[var(--vds-on-view2)] font-medium">
                <span>전역 갈망 지수</span>
                <span className="text-[var(--vds-on-view-primary)] font-bold">99.9%</span>
              </div>
              <div className="w-full bg-[var(--vds-outline2)] rounded-full h-1.5 overflow-hidden">
                <div className="bg-[var(--vds-primary)] h-1.5 rounded-full w-[99.9%]" />
              </div>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => openProfileModal('bio')}
              title="터치 또는 클릭하여 소개글 수정"
              className="group inline-flex items-center justify-center gap-1.5 px-3 py-1.5 mb-4 max-w-xs rounded-[8px] border border-transparent hover:border-[var(--vds-outline1)] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer"
            >
              <span
                className={`text-[13px] leading-[1.4] break-words ${
                  displayProfileBio
                    ? 'text-[var(--vds-on-view2)]'
                    : 'text-[var(--vds-on-view3)]'
                }`}
              >
                {displayProfileBio || '소개글 추가하기...'}
              </span>
              <Pencil className="w-3 h-3 text-[var(--vds-on-view3)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shrink-0" />
            </button>
          ) : (
            <p className="text-[13px] leading-[1.4] text-[var(--vds-on-view2)] px-2 max-w-xs mb-4">
              {displayProfileBio}
            </p>
          )}

          {/* SNS 및 프로필 액션 바 */}
          <div className="flex items-center gap-2 mb-5">
            {displayProfileWebsite && (
              <a
                href={displayProfileWebsite}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="웹사이트 / GitHub"
                className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-center transition-colors"
                title={displayProfileWebsite}
              >
                {displayProfileWebsite.toLowerCase().includes('github.com') ? (
                  <GithubIcon className="w-4 h-4" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
              </a>
            )}
            <a
              href={`mailto:${displayProfileEmail}`}
              aria-label="Email"
              className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-center transition-colors"
              title={`${displayProfileEmail}로 이메일 보내기`}
            >
              <Mail className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={handleLike}
              aria-label="전역 응원"
              className={`min-h-[44px] flex items-center gap-1.5 px-4 rounded-full border text-[13px] font-bold transition-colors cursor-pointer ${
                isLiked
                  ? 'bg-[var(--vds-primary-container)] border-[var(--vds-primary)] text-[var(--vds-on-view-primary)]'
                  : 'bg-[var(--vds-surface1)] border-[var(--vds-outline1)] text-[var(--vds-on-view1)] hover:border-[var(--vds-outline2)]'
              }`}
              title="전역 응원하기"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>전역 응원 {likes}</span>
            </button>
          </div>

          {/* 통계 요약 카드 (2열 헤어라인 카드 - 로그인 시 표시) */}
          {user && (
            <div className="w-full grid grid-cols-2 gap-2.5">
              <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-[12px] text-[var(--vds-on-view2)] font-medium">진열된 링크</p>
                  <p className="text-[15px] font-bold text-[var(--vds-on-view1)]">{links.length}개</p>
                </div>
              </div>
              <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-[12px] text-[var(--vds-on-view2)] font-medium">총 누적 클릭수</p>
                  <p className="text-[15px] font-bold text-[var(--vds-on-view1)]">
                    {totalClicks.toLocaleString()}회
                  </p>
                </div>
              </div>
            </div>
          )}
        </header>

        {isAuthLoading || !user ? (
          <section className="w-full mb-8 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-8 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--vds-primary)] mx-auto mb-2.5" />
            <p className="text-[13px] font-medium text-[var(--vds-on-view2)]">
              {isAuthLoading
                ? '로그인 상태를 확인하는 중입니다...'
                : '로그인 안내 페이지로 이동하는 중입니다...'}
            </p>
          </section>
        ) : (
          <>
            {/* Firestore 관리 바 & Primary CTA */}
        <section className="w-full mb-4 space-y-2">
          <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] flex items-center justify-center shrink-0 text-[var(--vds-on-view-primary)]">
                <Database className="w-4 h-4" />
              </div>
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-bold text-[var(--vds-on-view1)]">
                    링크 관리
                  </span>
                  <span className="text-[11px] px-2 py-0.5 bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] rounded-full font-bold">
                    최신순
                  </span>
                </div>
                <p
                  className="text-[11px] text-[var(--vds-on-view3)] font-mono truncate"
                  title={currentCollectionPath}
                >
                  {currentCollectionPath}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => loadLinks(false)}
                title="목록 새로고침"
                aria-label="목록 새로고침"
                className="min-h-[44px] min-w-[44px] bg-[var(--vds-surface1)] hover:border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] border border-[var(--vds-outline1)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    isFirestoreLoading ? 'animate-spin text-[var(--vds-primary)]' : ''
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[8px] text-[13px] font-bold transition-colors shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>새 링크 추가</span>
              </button>
            </div>
          </div>

          {/* 에러 Callout */}
          {firestoreError && (
            <div className="bg-[var(--vds-error-container)] border border-[var(--vds-error)]/30 rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-[12px] font-medium text-[var(--vds-error)]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{firestoreError}</span>
            </div>
          )}
        </section>

        {/* 검색 & FilterChip 영역 */}
        <section className="w-full mb-4 space-y-2.5">
          {/* TextField */}
          <div className="relative w-full">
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

          {/* FilterChip 목록 & 즐겨찾기 */}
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
              title="즐겨찾기만 보기"
            >
              <Star className={`w-3.5 h-3.5 ${showOnlyFavorites ? 'fill-current' : ''}`} />
              <span>즐겨찾기</span>
            </button>
          </div>
        </section>

        {/* 링크 목록 진열 영역 */}
        <section className="w-full space-y-2.5 mb-8">
          {isFirestoreLoading ? (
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
                    <div className="h-3 bg-[var(--vds-surface1)] rounded w-1/4 mt-2" />
                  </div>
                </div>
              ))}
              <p className="text-center text-[12px] text-[var(--vds-on-view2)] flex items-center justify-center gap-1.5 pt-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--vds-primary)]" />
                <span>링크 목록을 불러오는 중...</span>
              </p>
            </div>
          ) : filteredLinks.length === 0 ? (
            <div className="bg-[var(--vds-surface1)] rounded-[12px] border border-[var(--vds-outline2)] p-8 text-center space-y-3">
              <Globe className="w-8 h-8 text-[var(--vds-on-view3)] mx-auto" />
              {searchQuery || selectedCategory !== '전체' || showOnlyFavorites ? (
                <div>
                  <p className="text-[14px] font-bold text-[var(--vds-on-view1)]">
                    검색 조건에 맞는 링크가 없습니다.
                  </p>
                  <p className="text-[12px] text-[var(--vds-on-view2)] mt-1">
                    다른 검색어나 카테고리를 선택해보세요.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[14px] font-bold text-[var(--vds-on-view1)]">
                    등록된 링크가 없습니다.
                  </p>
                  <p className="text-[12px] text-[var(--vds-on-view3)] font-mono">
                    {currentCollectionPath}
                  </p>
                  <p className="text-[12px] text-[var(--vds-on-view2)]">
                    새 링크를 추가하여 목록을 채워보세요.
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(true)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[8px] text-[13px] font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>새 링크 추가</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSeedDummyData}
                      disabled={isSeeding}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] text-[13px] font-medium transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isSeeding ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Database className="w-4 h-4 text-[var(--vds-primary)]" />
                      )}
                      <span>샘플 데이터 등록</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            filteredLinks.map((link) => {
              const isFromFirestore = typeof link.id === 'string';
              const isEditing = editingId === link.id;

              if (isEditing && isFromFirestore) {
                return (
                  <div
                    key={link.id}
                    className="bg-[var(--vds-surface2)] rounded-[12px] border-2 border-[var(--vds-primary)] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2.5 border-b border-[var(--vds-outline1)]">
                      <div className="flex items-center gap-1.5 text-[13px] font-bold text-[var(--vds-on-view-primary)]">
                        <Pencil className="w-3.5 h-3.5" />
                        <span>링크 인라인 수정</span>
                      </div>
                      <button
                        type="button"
                        onClick={cancelEditingLink}
                        disabled={isUpdating}
                        className="p-1.5 text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] rounded-[8px] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer"
                        title="수정 취소"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <form
                      onSubmit={(e) => handleEditLinkSubmit(e, link.id as string)}
                      className="space-y-3 text-left text-[13px]"
                    >
                      <div>
                        <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                          링크 제목 <span className="text-[var(--vds-primary)]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="예: 내 기술 블로그, 유튜브 채널"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full min-h-[44px] px-3 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                          URL 주소 <span className="text-[var(--vds-primary)]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="예: https://velog.io/@taeyeob 또는 github.com"
                          value={editUrl}
                          onChange={(e) => setEditUrl(e.target.value)}
                          className="w-full min-h-[44px] px-3 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                          카테고리
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="min-h-[44px] px-2.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)]"
                          >
                            <option value="개발">개발</option>
                            <option value="검색">검색</option>
                            <option value="생산성">생산성</option>
                            <option value="디자인">디자인</option>
                            <option value="미디어">미디어</option>
                            <option value="소셜">소셜</option>
                            <option value="기타">기타</option>
                          </select>
                          <input
                            type="text"
                            placeholder="직접 입력 (선택)"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="flex-1 min-h-[44px] px-3 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                          설명 (선택)
                        </label>
                        <input
                          type="text"
                          placeholder="예: 개인 프로젝트 및 공부 기록 공유"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="w-full min-h-[44px] px-3 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                          태그 (쉼표로 구분)
                        </label>
                        <input
                          type="text"
                          placeholder="예: 블로그, 일상, 포트폴리오"
                          value={editTags}
                          onChange={(e) => setEditTags(e.target.value)}
                          className="w-full min-h-[44px] px-3 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-0.5">
                        <input
                          type="checkbox"
                          id={`edit-favorite-${link.id}`}
                          checked={editIsFavorite}
                          onChange={(e) => setEditIsFavorite(e.target.checked)}
                          className="w-4 h-4 rounded accent-[var(--vds-primary)] cursor-pointer"
                        />
                        <label
                          htmlFor={`edit-favorite-${link.id}`}
                          className="text-[13px] text-[var(--vds-on-view1)] font-medium cursor-pointer"
                        >
                          즐겨찾기에 등록하기
                        </label>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--vds-outline1)]">
                        <button
                          type="button"
                          onClick={cancelEditingLink}
                          disabled={isUpdating}
                          className="min-h-[44px] px-4 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                          취소
                        </button>
                        <button
                          type="submit"
                          disabled={isUpdating}
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-5 rounded-[8px] bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] font-bold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isUpdating ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>저장 중...</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4" />
                              <span>저장</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                );
              }

              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleLinkClick(link.id)}
                  className="group relative block bg-[var(--vds-surface2)] hover:bg-[var(--vds-surface1)] rounded-[12px] border border-[var(--vds-outline2)] hover:border-[var(--vds-primary)] p-3.5 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    {/* 파비콘/아이콘 컨테이너 */}
                    <div className="w-10 h-10 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                      {link.favicon ? (
                        <img
                          src={link.favicon}
                          alt={link.title}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <Globe className="w-5 h-5 text-[var(--vds-primary)]" />
                      )}
                    </div>

                    {/* 링크 메타데이터 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-[var(--vds-on-view1)] text-[14px] truncate group-hover:text-[var(--vds-on-view-primary)] transition-colors">
                            {link.title}
                          </span>
                          <span className="text-[11px] font-medium bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] px-2 py-0.5 rounded-full shrink-0 border border-[var(--vds-outline1)]">
                            {link.category}
                          </span>
                        </div>

                        {/* 우측 액션: 즐겨찾기, 수정 & 삭제 (항상 표시) */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => toggleFavorite(link.id, link.isFavorite, e)}
                            className="p-1.5 text-[var(--vds-on-view3)] hover:text-[var(--vds-warning)] transition-colors cursor-pointer"
                            title={link.isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                link.isFavorite
                                  ? 'fill-[var(--vds-warning)] text-[var(--vds-warning)]'
                                  : ''
                              }`}
                            />
                          </button>
                          {isFromFirestore && (
                            <>
                              <button
                                type="button"
                                onClick={(e) => startEditingLink(link, e)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[11px] font-medium text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] hover:text-[var(--vds-on-view-primary)] transition-colors cursor-pointer"
                                title="링크 수정"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>수정</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => openDeleteModal(link.id as string, link.title, e)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-[8px] bg-[var(--vds-error-container)] border border-[var(--vds-error)]/25 text-[11px] font-medium text-[var(--vds-error)] hover:border-[var(--vds-error)] transition-colors cursor-pointer"
                                title="링크 삭제"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>삭제</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <p className="text-[13px] text-[var(--vds-on-view2)] line-clamp-1 mt-0.5">
                        {link.description || link.url}
                      </p>

                      {/* 등록 일시(createdAt), 태그 리스트 & 클릭 수 */}
                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[var(--vds-outline1)] text-[12px] text-[var(--vds-on-view3)]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {link.createdAt && (
                            <span
                              className="text-[11px] text-[var(--vds-on-view3)] flex items-center gap-1 font-mono"
                              title={`등록일시: ${link.createdAt}`}
                            >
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
                          {link.clicks !== undefined && (
                            <span className="text-[11px] text-[var(--vds-on-view2)] flex items-center gap-0.5">
                              <TrendingUp className="w-3 h-3 text-[var(--vds-primary)]" />
                              {link.clicks.toLocaleString()}
                            </span>
                          )}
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
              );
            })
          )}
        </section>
          </>
        )}

        {/* 하단 바이럴 배너 (Made with 마이링크) */}
        <footer className="w-full text-center pb-6">
          <a
            href="https://mylink.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[12px] font-medium text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] hover:border-[var(--vds-primary)] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--vds-primary)]" />
            <span>
              Made with <strong className="font-bold text-[var(--vds-on-view1)]">마이링크 (MyLink)</strong>
            </span>
          </a>
          <p className="text-[11px] text-[var(--vds-on-view3)] mt-2">
            © {new Date().getFullYear()} 김태엽 (Taeyeob Gim) • All rights reserved.
          </p>
        </footer>
      </div>

      {/* ============================================================== */}
      {/* 새 링크 추가 ModalBottomSheet (모바일 바텀 시트 ↔ PC 센터 모달) */}
      {/* ============================================================== */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-[2px]"
          onClick={() => !isSubmitting && setIsAddModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-t-[20px] sm:rounded-[16px] p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 모바일 바텀시트 핸들 */}
            <div className="w-10 h-1 rounded-full bg-[var(--vds-outline2)] mx-auto sm:hidden" />

            {/* 모달 헤더 */}
            <div className="flex items-center justify-between pb-3 border-b border-[var(--vds-outline1)]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center">
                  <FolderPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[var(--vds-on-view1)]">새 링크 추가</h3>
                  <p className="text-[11px] text-[var(--vds-on-view3)] font-mono">
                    {currentCollectionPath}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] rounded-[8px] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 입력 폼 */}
            <form onSubmit={handleAddLinkSubmit} className="space-y-3.5 text-left text-[13px]">
              <div>
                <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                  링크 제목 <span className="text-[var(--vds-primary)]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 내 기술 블로그, 유튜브 채널"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                  URL 주소 <span className="text-[var(--vds-primary)]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: https://velog.io/@taeyeob 또는 github.com"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                  카테고리
                </label>
                <div className="flex gap-2">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="min-h-[44px] px-3 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)]"
                  >
                    <option value="개발">개발</option>
                    <option value="검색">검색</option>
                    <option value="생산성">생산성</option>
                    <option value="디자인">디자인</option>
                    <option value="미디어">미디어</option>
                    <option value="소셜">소셜</option>
                    <option value="기타">기타</option>
                  </select>
                  <input
                    type="text"
                    placeholder="직접 입력 (선택)"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="flex-1 min-h-[44px] px-3 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                  설명 (선택)
                </label>
                <input
                  type="text"
                  placeholder="예: 개인 프로젝트 및 공부 기록 공유"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[var(--vds-on-view2)] font-medium mb-1">
                  태그 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  placeholder="예: 블로그, 일상, 포트폴리오"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] text-[var(--vds-on-view1)] rounded-[8px] focus:outline-none focus:border-[var(--vds-primary)] placeholder:text-[var(--vds-on-view3)]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="favorite-checkbox"
                  checked={newIsFavorite}
                  onChange={(e) => setNewIsFavorite(e.target.checked)}
                  className="w-4 h-4 rounded accent-[var(--vds-primary)] cursor-pointer"
                />
                <label
                  htmlFor="favorite-checkbox"
                  className="text-[13px] text-[var(--vds-on-view1)] font-medium cursor-pointer"
                >
                  즐겨찾기에 등록하기
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--vds-outline1)]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={isSubmitting}
                  className="min-h-[44px] px-4 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] font-medium transition-colors cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-5 rounded-[8px] bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>저장 중...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>저장하기</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 삭제 확인 ModalBottomSheet */}
      {/* ============================================================== */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-[2px]"
          onClick={() => !isDeleting && setDeleteTarget(null)}
        >
          <div
            className="relative w-full max-w-sm bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-t-[20px] sm:rounded-[16px] p-5 sm:p-6 space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 모바일 바텀시트 핸들 */}
            <div className="w-10 h-1 rounded-full bg-[var(--vds-outline2)] mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-error-container)] text-[var(--vds-error)] flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4" />
                </div>
                <h3 className="text-[16px] font-bold text-[var(--vds-on-view1)]">
                  정말 삭제하시겠습니까?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[var(--vds-on-view2)] hover:text-[var(--vds-on-view1)] rounded-[8px] hover:bg-[var(--vds-surface1)] transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] rounded-[8px] px-3.5 py-2.5">
              <p className="text-[11px] text-[var(--vds-on-view3)] mb-0.5">삭제할 링크</p>
              <p className="text-[14px] font-bold text-[var(--vds-on-view1)] break-words">
                {deleteTarget.title}
              </p>
            </div>

            <p className="text-[13px] font-bold text-[var(--vds-error)]">
              이 작업은 되돌릴 수 없습니다
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--vds-outline1)]">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="min-h-[44px] px-4 rounded-[8px] bg-[var(--vds-surface1)] text-[var(--vds-on-view1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={confirmDeleteLink}
                disabled={isDeleting}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-[8px] bg-[var(--vds-error)] text-white text-[13px] font-bold transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>삭제 중...</span>
                  </>
                ) : (
                  <span>삭제하기</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ============================================================== */}
      {/* 프로필 수정 ModalBottomSheet */}
      {/* ============================================================== */}
      {user && (
        <ProfileEditModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          user={user}
          currentProfile={userProfile}
          fallbackDisplayName={fallbackDisplayName}
          defaultTitle={PROFILE_INFO.title}
          defaultBio={PROFILE_INFO.bio}
          defaultWebsiteUrl={PROFILE_INFO.socials.github}
          initialFocusField={profileFocusField}
          onProfileUpdated={(updated) => {
            setUserProfile(updated);
            setAvatarError(false);
            showToast('프로필이 수정되었습니다.');
          }}
        />
      )}
    </main>
  );
}
