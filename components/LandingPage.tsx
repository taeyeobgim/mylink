'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Gauge,
  Globe,
  Heart,
  Layers,
  Loader2,
  Mail,
  Moon,
  MousePointerClick,
  Palette,
  Pencil,
  Search,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';

interface DemoLink {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  tags: string[];
  clicks: number;
  isFavorite: boolean;
}

interface DemoPersona {
  id: 'developer' | 'designer' | 'creator';
  chipLabel: string;
  badgeIcon: 'code' | 'palette' | 'video';
  handle: string;
  name: string;
  initials: string;
  title: string;
  bio: string;
  websiteLabel: string;
  dDayLabel: string;
  dDayText: string;
  gaugeLabel: string;
  gaugeValue: number;
  cheerLabel: string;
  cheerCount: number;
  links: DemoLink[];
}

const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: 'developer',
    chipLabel: '개발자',
    badgeIcon: 'code',
    handle: 'taeyeob',
    name: '김태엽',
    initials: 'TY',
    title: 'Next.js & React 웹 개발자',
    bio: '코드로 아이디어를 제품으로 연결합니다. 사이드 프로젝트와 개발 기록을 모았어요.',
    websiteLabel: 'github.com/taeyeobgim',
    dDayLabel: '새 서비스 런칭',
    dDayText: 'D-14',
    gaugeLabel: '오늘의 몰입 지수',
    gaugeValue: 92,
    cheerLabel: '응원하기',
    cheerCount: 28,
    links: [
      {
        id: 'dev-1',
        title: 'GitHub 저장소',
        description: '오픈소스 프로젝트 & 마이링크 소스코드',
        url: 'https://github.com/taeyeobgim',
        category: '개발',
        tags: ['Next.js', 'TypeScript'],
        clicks: 198,
        isFavorite: true,
      },
      {
        id: 'dev-2',
        title: 'Velog 기술 블로그',
        description: 'React 19 · Tailwind v4 트러블슈팅 노트',
        url: 'https://velog.io',
        category: '기록',
        tags: ['아키텍처', '회고'],
        clicks: 142,
        isFavorite: true,
      },
      {
        id: 'dev-3',
        title: '프로젝트 포트폴리오',
        description: '최근 진행한 웹 서비스와 UI 실험 모음',
        url: 'https://mylink.kr',
        category: '소개',
        tags: ['이력서', '협업'],
        clicks: 87,
        isFavorite: false,
      },
    ],
  },
  {
    id: 'designer',
    chipLabel: '디자이너',
    badgeIcon: 'palette',
    handle: 'sumin.ux',
    name: '이수민',
    initials: 'SM',
    title: 'Product & Design System Designer',
    bio: '작은 디테일이 만드는 직관적인 경험을 설계합니다. 작업물과 레퍼런스를 공유해요.',
    websiteLabel: 'sumin.design',
    dDayLabel: '디자인 시스템 v2',
    dDayText: 'D-7',
    gaugeLabel: '영감 충전율',
    gaugeValue: 86,
    cheerLabel: '영감 보내기',
    cheerCount: 41,
    links: [
      {
        id: 'des-1',
        title: 'Figma 컴포넌트 라이브러리',
        description: 'VDS 기반 모바일·데스크톱 UI 키트',
        url: 'https://figma.com',
        category: '디자인',
        tags: ['UI키트', '토큰'],
        clicks: 234,
        isFavorite: true,
      },
      {
        id: 'des-2',
        title: 'Behance 케이스 스터디',
        description: '리브랜딩 및 사용자 리서치 아카이브',
        url: 'https://behance.net',
        category: '포트폴리오',
        tags: ['UX', '프로토타입'],
        clicks: 165,
        isFavorite: false,
      },
      {
        id: 'des-3',
        title: '디자인 커피챗 신청',
        description: '주니어 디자이너 포트폴리오 피드백',
        url: 'https://notion.so',
        category: '소셜',
        tags: ['커피챗', '멘토링'],
        clicks: 93,
        isFavorite: true,
      },
    ],
  },
  {
    id: 'creator',
    chipLabel: '크리에이터',
    badgeIcon: 'video',
    handle: 'haru_vlog',
    name: '하루로그',
    initials: 'HR',
    title: '일상 · 데스크셋업 크리에이터',
    bio: '책상 위 작은 가젯과 작업 루틴을 기록합니다. 영상 속 아이템 정보는 아래 링크에!',
    websiteLabel: 'youtube.com/@haru',
    dDayLabel: '구독자 1만명 목표',
    dDayText: 'D-21',
    gaugeLabel: '이번 주 업로드 텐션',
    gaugeValue: 95,
    cheerLabel: '좋아요 남기기',
    cheerCount: 64,
    links: [
      {
        id: 'cre-1',
        title: 'YouTube 최신 브이로그',
        description: '초보 개발자 & 크리에이터 데스크투어 Ep.12',
        url: 'https://youtube.com',
        category: '미디어',
        tags: ['브이로그', '데스크셋업'],
        clicks: 312,
        isFavorite: true,
      },
      {
        id: 'cre-2',
        title: '영상 속 사용 장비 리스트',
        description: '키보드, 모니터, 조명 정보 한눈에 보기',
        url: 'https://notion.so',
        category: '추천',
        tags: ['가젯', 'Q&A'],
        clicks: 249,
        isFavorite: true,
      },
      {
        id: 'cre-3',
        title: '협업 & 비즈니스 문의',
        description: '브랜드 콜라보 및 콘텐츠 제휴 안내',
        url: 'https://mylink.kr',
        category: '비즈니스',
        tags: ['문의', '제휴'],
        clicks: 76,
        isFavorite: false,
      },
    ],
  },
];

const CHART_BAR_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
];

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

function PersonaIcon({ kind }: { kind: DemoPersona['badgeIcon'] }) {
  if (kind === 'code') return <Code2 className="w-3.5 h-3.5" />;
  if (kind === 'palette') return <Palette className="w-3.5 h-3.5" />;
  return <Video className="w-3.5 h-3.5" />;
}

interface LandingPageProps {
  isDark: boolean;
  isAuthActionLoading: boolean;
  onLogin: () => void;
  onToggleTheme: () => void;
  onShowToast: (message: string) => void;
}

export default function LandingPage({
  isDark,
  isAuthActionLoading,
  onLogin,
  onToggleTheme,
  onShowToast,
}: LandingPageProps) {
  const [activePersonaId, setActivePersonaId] =
    useState<DemoPersona['id']>('developer');
  const [customHandle, setCustomHandle] = useState<string>('');
  const [selectedDemoCategory, setSelectedDemoCategory] =
    useState<string>('전체');
  const [demoClicksMap, setDemoClicksMap] = useState<Record<string, number>>(
    {}
  );
  const [lastClickedId, setLastClickedId] = useState<string | null>(null);
  const [cheeredMap, setCheeredMap] = useState<Record<string, boolean>>({});
  const [copiedDemoUrl, setCopiedDemoUrl] = useState<boolean>(false);

  // 프로필 꾸미기 위젯 실시간 토글 상태 (히어로 폰 프리뷰와 벤토 카드가 연동됨)
  const [showDDayWidget, setShowDDayWidget] = useState<boolean>(true);
  const [showGaugeWidget, setShowGaugeWidget] = useState<boolean>(true);
  const [showCheerWidget, setShowCheerWidget] = useState<boolean>(true);

  // 통계 프리뷰 탭 ('links' | 'categories')
  const [statsTab, setStatsTab] = useState<'links' | 'categories'>('links');

  const activePersona = useMemo(
    () =>
      DEMO_PERSONAS.find((persona) => persona.id === activePersonaId) ??
      DEMO_PERSONAS[0],
    [activePersonaId]
  );

  const sanitizedCustom = customHandle.replace(/[\/\\]/g, '').trim();
  const effectiveHandle = sanitizedCustom || activePersona.handle;
  const effectiveName = sanitizedCustom || activePersona.name;
  const effectiveInitials = sanitizedCustom
    ? sanitizedCustom.slice(0, 2).toUpperCase()
    : activePersona.initials;

  const isDemoCheered = !!cheeredMap[activePersona.id];
  const effectiveCheerCount =
    activePersona.cheerCount + (isDemoCheered ? 1 : 0);

  const personaLinksWithClicks = useMemo(() => {
    return activePersona.links.map((item) => ({
      ...item,
      clicks: item.clicks + (demoClicksMap[item.id] ?? 0),
    }));
  }, [activePersona.links, demoClicksMap]);

  const demoCategories = useMemo(() => {
    const cats = Array.from(
      new Set(personaLinksWithClicks.map((link) => link.category))
    );
    return ['전체', ...cats];
  }, [personaLinksWithClicks]);

  const filteredDemoLinks = useMemo(() => {
    if (selectedDemoCategory === '전체') return personaLinksWithClicks;
    return personaLinksWithClicks.filter(
      (link) => link.category === selectedDemoCategory
    );
  }, [personaLinksWithClicks, selectedDemoCategory]);

  const totalDemoClicks = useMemo(
    () => personaLinksWithClicks.reduce((sum, item) => sum + item.clicks, 0),
    [personaLinksWithClicks]
  );

  const maxBarClicks = useMemo(
    () =>
      Math.max(
        1,
        ...personaLinksWithClicks.map((item) => item.clicks)
      ),
    [personaLinksWithClicks]
  );

  const handleSelectPersona = (personaId: DemoPersona['id']) => {
    setActivePersonaId(personaId);
    setSelectedDemoCategory('전체');
    setLastClickedId(null);
  };

  const handleDemoLinkClick = (link: DemoLink) => {
    setDemoClicksMap((prev) => ({
      ...prev,
      [link.id]: (prev[link.id] ?? 0) + 1,
    }));
    setLastClickedId(link.id);
    onShowToast(`데모 클릭 +1! "${link.title}" 통계에 반영되었어요.`);
  };

  const handleDemoCheer = () => {
    const next = !isDemoCheered;
    setCheeredMap((prev) => ({
      ...prev,
      [activePersona.id]: next,
    }));
    if (next) {
      onShowToast(`${effectiveName}님에게 공감을 보냈습니다!`);
    }
  };

  const handleCopyDemoShare = () => {
    if (typeof window === 'undefined') return;
    const previewUrl = `${window.location.origin}/${encodeURIComponent(effectiveHandle)}`;
    navigator.clipboard?.writeText(previewUrl);
    setCopiedDemoUrl(true);
    onShowToast(`체험 주소(${previewUrl})가 복사되었습니다.`);
    setTimeout(() => setCopiedDemoUrl(false), 1800);
  };

  return (
    <div className="w-full flex-1 flex flex-col">
      {/* ============================================================ */}
      {/* 1. HERO SECTION: 2열 반응형 (모바일 1열 스택 ↔ PC 12열 그리드) */}
      {/* ============================================================ */}
      <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 lg:pt-16 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* 좌측: 카피 + 실시간 주소 체험 + CTA */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5 sm:space-y-6">
            {/* 라이브 배지 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--vds-primary-container)] border border-[var(--vds-outline2)] text-[12px] font-bold text-[var(--vds-on-view-primary)]">
              <span className="w-2 h-2 rounded-full bg-[var(--vds-primary)] animate-pulse" />
              <span>한국형 링크인바이오 · 무료 시작</span>
            </div>

            {/* 메인 헤드라인 */}
            <div className="space-y-3">
              <h1 className="text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold leading-[1.18] tracking-tight text-[var(--vds-on-view1)]">
                단 하나의 링크로
                <br />
                <span className="text-[var(--vds-primary)]">내 모든 채널</span>을
                연결해요
              </h1>
              <p className="text-[14px] sm:text-[16px] leading-[1.6] text-[var(--vds-on-view2)] max-w-xl">
                GitHub, 블로그, 유튜브, 포트폴리오까지 흩어진 링크를 깔끔한
                프로필 카드 하나에 담으세요. D-Day 뱃지, 상태 게이지, 실시간
                클릭 통계까지 무료로 제공합니다.
              </p>
            </div>

            {/* 인터랙티브 고유 주소 & 페르소나 체험 박스 */}
            <div className="w-full max-w-lg bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[14px] p-3.5 sm:p-4 text-left space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-[var(--vds-on-view1)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--vds-primary)]" />
                  <span>내 고유 주소 미리 만들어보기</span>
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view-primary)]">
                  실시간 미리보기
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] focus-within:border-[var(--vds-primary)] rounded-[10px] px-3 min-h-[46px] transition-colors">
                <span className="text-[13px] font-mono text-[var(--vds-on-view3)] shrink-0 select-none">
                  mylink.kr/
                </span>
                <input
                  type="text"
                  maxLength={20}
                  value={customHandle}
                  onChange={(e) => setCustomHandle(e.target.value)}
                  placeholder={activePersona.handle}
                  aria-label="내 고유 이름 미리 입력"
                  className="w-full min-w-0 bg-transparent text-[14px] font-bold text-[var(--vds-on-view1)] placeholder:text-[var(--vds-on-view3)] placeholder:font-medium focus:outline-none"
                />
                {customHandle && (
                  <button
                    type="button"
                    onClick={() => setCustomHandle('')}
                    aria-label="입력 지우기"
                    className="p-1 text-[var(--vds-on-view3)] hover:text-[var(--vds-on-view1)] rounded-[6px] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* 페르소나 프리셋 칩 */}
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                <span className="text-[11px] text-[var(--vds-on-view3)] font-medium mr-1">
                  예시 테마:
                </span>
                {DEMO_PERSONAS.map((persona) => {
                  const isActive = persona.id === activePersona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => handleSelectPersona(persona.id)}
                      className={`min-h-[32px] px-2.5 rounded-full text-[12px] inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--vds-inverse-surface)] text-[var(--vds-on-inverse-surface)] border-transparent font-bold'
                          : 'bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] font-medium'
                      }`}
                    >
                      <PersonaIcon kind={persona.badgeIcon} />
                      <span>{persona.chipLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 주요 CTA 버튼 */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={onLogin}
                disabled={isAuthActionLoading}
                className="min-h-[48px] px-5 py-2.5 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[10px] text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 break-keep text-center leading-snug"
              >
                {isAuthActionLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <GoogleIcon className="w-4 h-4 bg-white rounded-full p-0.5 shrink-0" />
                )}
                <span>Google로 3초 만에 시작하기</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href="#features"
                className="min-h-[48px] px-5 py-2.5 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] hover:border-[var(--vds-primary)] text-[var(--vds-on-view1)] rounded-[10px] text-[14px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors break-keep text-center leading-snug"
              >
                <span>기능 둘러보기</span>
              </a>
            </div>

            {/* 신뢰 요약 칩 */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1.5 text-[12px] text-[var(--vds-on-view2)] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[var(--vds-success)]" />
                무제한 링크 등록
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[var(--vds-success)]" />
                다크 · 라이트 모드 지원
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[var(--vds-success)]" />
                클릭 통계 차트 내장
              </span>
            </div>
          </div>

          {/* 우측: 인터랙티브 스마트폰 프리뷰 목업 */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <div className="w-full max-w-[360px] rounded-[24px] border-2 border-[var(--vds-outline2)] bg-[var(--vds-surface2)] p-3 sm:p-3.5">
              {/* 상단 디바이스 바 & 가상 URL */}
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--vds-outline1)]">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[var(--vds-outline2)]" />
                  <span className="w-2 h-2 rounded-full bg-[var(--vds-outline2)]" />
                </div>

                <div className="flex-1 min-w-0 bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] rounded-full px-3 py-1 flex items-center justify-between gap-1.5">
                  <span className="text-[11px] font-mono text-[var(--vds-on-view2)] truncate">
                    mylink.kr/
                    <strong className="text-[var(--vds-on-view1)] font-bold">
                      {effectiveHandle}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyDemoShare}
                    aria-label="미리보기 주소 복사"
                    title="미리보기 주소 복사"
                    className="text-[var(--vds-on-view3)] hover:text-[var(--vds-primary)] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedDemoUrl ? (
                      <Check className="w-3 h-3 text-[var(--vds-success)]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] shrink-0">
                  LIVE
                </span>
              </div>

              {/* 폰 스크린 내부 콘텐츠 */}
              <div className="bg-[var(--vds-bg)] rounded-[16px] border border-[var(--vds-outline1)] p-3.5 space-y-3.5">
                {/* 프로필 헤더 */}
                <div className="flex flex-col items-center text-center">
                  {showDDayWidget && (
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--vds-primary-container)] border border-[var(--vds-outline1)] text-[11px] font-bold text-[var(--vds-on-view-primary)] mb-2.5 animate-in fade-in duration-200">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {activePersona.dDayLabel} {activePersona.dDayText}
                      </span>
                    </div>
                  )}

                  {/* 아바타 */}
                  <div className="w-16 h-16 rounded-full p-[2.5px] bg-[var(--vds-primary)] mb-2">
                    <div className="w-full h-full rounded-full bg-[var(--vds-surface2)] border-2 border-[var(--vds-bg)] flex items-center justify-center text-[17px] font-extrabold text-[var(--vds-on-view1)] tracking-wide">
                      {effectiveInitials}
                    </div>
                  </div>

                  <h2 className="text-[16px] font-extrabold text-[var(--vds-on-view1)] tracking-tight max-w-full truncate">
                    {effectiveName}
                  </h2>
                  <p className="text-[11px] font-medium text-[var(--vds-on-view2)] mt-0.5">
                    {activePersona.title}
                  </p>

                  {/* 선택형 상태 게이지 카드 */}
                  {showGaugeWidget && (
                    <div className="w-full mt-2.5 px-3 py-2.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] rounded-[10px] text-left animate-in fade-in duration-200">
                      <div className="flex items-center justify-between text-[11px] font-medium text-[var(--vds-on-view2)] mb-1">
                        <span className="truncate">
                          {activePersona.gaugeLabel}
                        </span>
                        <span className="font-bold text-[var(--vds-on-view-primary)]">
                          {activePersona.gaugeValue}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[var(--vds-outline2)] overflow-hidden">
                        <div
                          className="h-1.5 rounded-full bg-[var(--vds-primary)] transition-all duration-300"
                          style={{ width: `${activePersona.gaugeValue}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] leading-[1.45] text-[var(--vds-on-view2)] mt-2.5 line-clamp-2">
                    {activePersona.bio}
                  </p>

                  {/* 소셜 아이콘 & 인터랙티브 공감 버튼 */}
                  <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
                    <span className="w-9 h-9 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] flex items-center justify-center text-[var(--vds-on-view1)] shrink-0">
                      <Globe className="w-3.5 h-3.5" />
                    </span>
                    <span className="w-9 h-9 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] flex items-center justify-center text-[var(--vds-on-view1)] shrink-0">
                      <Mail className="w-3.5 h-3.5" />
                    </span>
                    {showCheerWidget && (
                      <button
                        type="button"
                        onClick={handleDemoCheer}
                        className={`min-h-[36px] px-3 py-1.5 rounded-full border text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 break-keep text-center leading-snug ${
                          isDemoCheered
                            ? 'bg-[var(--vds-primary-container)] border-[var(--vds-primary)] text-[var(--vds-on-view-primary)]'
                            : 'bg-[var(--vds-surface1)] border-[var(--vds-outline1)] text-[var(--vds-on-view1)] hover:border-[var(--vds-outline2)]'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isDemoCheered ? 'fill-current' : ''
                          }`}
                        />
                        <span>
                          {activePersona.cheerLabel} {effectiveCheerCount}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 카테고리 필터 칩 */}
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {demoCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedDemoCategory(cat)}
                      className={`min-h-[28px] px-2.5 rounded-full text-[11px] shrink-0 border transition-colors cursor-pointer ${
                        selectedDemoCategory === cat
                          ? 'bg-[var(--vds-inverse-surface)] text-[var(--vds-on-inverse-surface)] border-transparent font-bold'
                          : 'bg-[var(--vds-surface1)] text-[var(--vds-on-view2)] border-[var(--vds-outline1)] font-medium hover:border-[var(--vds-outline2)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* 인터랙티브 링크 카드 리스트 */}
                <div className="space-y-2">
                  {filteredDemoLinks.map((link) => {
                    const isJustClicked = lastClickedId === link.id;
                    return (
                      <button
                        key={link.id}
                        type="button"
                        onClick={() => handleDemoLinkClick(link)}
                        className={`w-full text-left bg-[var(--vds-surface2)] hover:bg-[var(--vds-surface1)] rounded-[10px] border p-2.5 transition-all cursor-pointer active:scale-[0.99] ${
                          isJustClicked
                            ? 'border-[var(--vds-primary)]'
                            : 'border-[var(--vds-outline2)] hover:border-[var(--vds-primary)]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] flex items-center justify-center shrink-0 text-[var(--vds-primary)]">
                            <Globe className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-[12px] font-bold text-[var(--vds-on-view1)] truncate">
                                  {link.title}
                                </span>
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view2)] shrink-0">
                                  {link.category}
                                </span>
                              </div>
                              {link.isFavorite && (
                                <Star className="w-3 h-3 fill-[var(--vds-warning)] text-[var(--vds-warning)] shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-[var(--vds-on-view2)] truncate mt-0.5">
                              {link.description}
                            </p>
                            <div className="flex items-center justify-between gap-2 mt-1.5 pt-1.5 border-t border-[var(--vds-outline1)]">
                              <div className="flex items-center gap-1 min-w-0 overflow-hidden">
                                {link.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-[10px] text-[var(--vds-on-view3)] truncate"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    isJustClicked
                                      ? 'bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)]'
                                      : 'bg-[var(--vds-surface1)] text-[var(--vds-on-view2)]'
                                  }`}
                                >
                                  <MousePointerClick className="w-2.5 h-2.5" />
                                  <span>{link.clicks}</span>
                                </span>
                                <ExternalLink className="w-3 h-3 text-[var(--vds-on-view3)]" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 체험 힌트 */}
                <p className="text-center text-[10px] font-medium text-[var(--vds-on-view3)] pt-0.5">
                  카드를 눌러 실시간 클릭수·공감 카운트를 체험해보세요
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. HOW IT WORKS: 3단계 시작 흐름                              */}
      {/* ============================================================ */}
      <section className="w-full border-t border-[var(--vds-outline1)] bg-[var(--vds-surface1)]">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10 space-y-2">
            <span className="inline-block text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[var(--vds-primary-container)] border border-[var(--vds-outline1)] text-[var(--vds-on-view-primary)]">
              3-STEP START
            </span>
            <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[var(--vds-on-view1)] tracking-tight">
              복잡한 설정 없이 3단계로 완성돼요
            </h2>
            <p className="text-[13px] sm:text-[14px] text-[var(--vds-on-view2)]">
              가입부터 공개 프로필 발행까지, 1분 안에 나만의 링크 허브를
              완성할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] font-extrabold text-[13px] flex items-center justify-center border border-[var(--vds-outline1)]">
                  01
                </span>
                <span className="text-[11px] font-mono text-[var(--vds-on-view3)]">
                  Google OAuth
                </span>
              </div>
              <h3 className="text-[16px] font-bold text-[var(--vds-on-view1)]">
                로그인 후 고유 이름 선점
              </h3>
              <p className="text-[13px] leading-[1.55] text-[var(--vds-on-view2)]">
                Google 계정으로 3초 만에 시작하고, 중복 검사를 통해 나만의
                공개 주소(/{'{'}내이름{'}'})를 바로 발급받으세요.
              </p>
            </div>

            <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] font-extrabold text-[13px] flex items-center justify-center border border-[var(--vds-outline1)]">
                  02
                </span>
                <span className="text-[11px] font-mono text-[var(--vds-on-view3)]">
                  Link &amp; Widget
                </span>
              </div>
              <h3 className="text-[16px] font-bold text-[var(--vds-on-view1)]">
                링크와 개성 위젯 조립
              </h3>
              <p className="text-[13px] leading-[1.55] text-[var(--vds-on-view2)]">
                URL만 넣으면 파비콘이 자동 추출됩니다. 카테고리·태그 정리부터
                D-Day 뱃지, 상태 지수 카드까지 원하는 요소만 켜보세요.
              </p>
            </div>

            <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[12px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] font-extrabold text-[13px] flex items-center justify-center border border-[var(--vds-outline1)]">
                  03
                </span>
                <span className="text-[11px] font-mono text-[var(--vds-on-view3)]">
                  /stats Analytics
                </span>
              </div>
              <h3 className="text-[16px] font-bold text-[var(--vds-on-view1)]">
                공유하고 클릭 흐름 확인
              </h3>
              <p className="text-[13px] leading-[1.55] text-[var(--vds-on-view2)]">
                인스타그램·블로그 바이오에 내 주소를 올리고, 통계 페이지의
                막대·원형 차트로 인기 링크를 한눈에 추적하세요.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. INTERACTIVE BENTO FEATURES                                */}
      {/* ============================================================ */}
      <section
        id="features"
        className="w-full border-t border-[var(--vds-outline1)]"
      >
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
            <div className="space-y-1.5">
              <span className="inline-block text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view-primary)]">
                FEATURES
              </span>
              <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[var(--vds-on-view1)] tracking-tight">
                작지만 알차게, 직접 눌러보며 확인하세요
              </h2>
            </div>
            <p className="text-[13px] text-[var(--vds-on-view2)]">
              마이링크에서 실제로 제공하는 핵심 기능들입니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4">
            {/* Bento 1: 실시간 클릭 애널리틱스 미니 차트 (히어로 목업 클릭수와 실시간 연동) */}
            <div className="md:col-span-2 lg:col-span-4 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[14px] p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[var(--vds-on-view-primary)]">
                    <BarChart3 className="w-4 h-4" />
                    <span>실시간 클릭 애널리틱스 (/stats)</span>
                  </div>
                  <h3 className="text-[17px] font-extrabold text-[var(--vds-on-view1)]">
                    누가 어떤 링크를 가장 많이 눌렀을까요?
                  </h3>
                </div>

                {/* 탭 전환 */}
                <div className="inline-flex items-center p-1 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setStatsTab('links')}
                    className={`px-2.5 py-1 rounded-[6px] text-[11px] font-bold transition-colors cursor-pointer ${
                      statsTab === 'links'
                        ? 'bg-[var(--vds-surface2)] text-[var(--vds-on-view1)] border border-[var(--vds-outline2)]'
                        : 'text-[var(--vds-on-view2)]'
                    }`}
                  >
                    링크별 클릭
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatsTab('categories')}
                    className={`px-2.5 py-1 rounded-[6px] text-[11px] font-bold transition-colors cursor-pointer ${
                      statsTab === 'categories'
                        ? 'bg-[var(--vds-surface2)] text-[var(--vds-on-view1)] border border-[var(--vds-outline2)]'
                        : 'text-[var(--vds-on-view2)]'
                    }`}
                  >
                    카테고리 비중
                  </button>
                </div>
              </div>

              {/* 미니 차트 바 */}
              <div className="bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] rounded-[12px] p-4 space-y-3">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-[var(--vds-on-view2)]">
                    {activePersona.name} 데모 기준 총 누적 클릭
                  </span>
                  <span className="font-extrabold text-[var(--vds-on-view1)] inline-flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-[var(--vds-primary)]" />
                    {totalDemoClicks.toLocaleString()}회
                  </span>
                </div>

                <div className="space-y-2.5">
                  {personaLinksWithClicks.map((link, idx) => {
                    const ratio =
                      statsTab === 'links'
                        ? Math.round((link.clicks / maxBarClicks) * 100)
                        : totalDemoClicks > 0
                          ? Math.round((link.clicks / totalDemoClicks) * 100)
                          : 0;
                    const barColor =
                      CHART_BAR_COLORS[idx % CHART_BAR_COLORS.length];

                    return (
                      <div key={link.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="font-medium text-[var(--vds-on-view1)] truncate">
                            {statsTab === 'links'
                              ? link.title
                              : `${link.category} (${link.title})`}
                          </span>
                          <span className="font-bold text-[var(--vds-on-view2)] shrink-0 tabular-nums">
                            {statsTab === 'links'
                              ? `${link.clicks}회`
                              : `${ratio}%`}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[var(--vds-outline1)] overflow-hidden">
                          <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.max(8, ratio)}%`,
                              backgroundColor: barColor,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bento 2: 선택형 프로필 위젯 토글러 (히어로 프리뷰와 실시간 동기화) */}
            <div className="lg:col-span-2 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[14px] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[var(--vds-on-view-primary)]">
                  <Sparkles className="w-4 h-4" />
                  <span>조립형 프로필 위젯</span>
                </div>
                <h3 className="text-[17px] font-extrabold text-[var(--vds-on-view1)]">
                  원하는 꾸미기 요소만 켜고 끄세요
                </h3>
                <p className="text-[12px] text-[var(--vds-on-view2)]">
                  스위치를 누르면 위 스마트폰 미리보기에 즉시 반영돼요.
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowDDayWidget((prev) => !prev)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[10px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-between gap-2 transition-colors cursor-pointer break-keep text-left"
                >
                  <span className="flex items-center gap-2 text-[12px] font-bold text-[var(--vds-on-view1)]">
                    <Calendar className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                    D-Day 뱃지
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      showDDayWidget
                        ? 'bg-[var(--vds-primary)] justify-end'
                        : 'bg-[var(--vds-outline2)] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGaugeWidget((prev) => !prev)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[10px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-between gap-2 transition-colors cursor-pointer break-keep text-left"
                >
                  <span className="flex items-center gap-2 text-[12px] font-bold text-[var(--vds-on-view1)]">
                    <Gauge className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                    반응형 상태 지수 %
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      showGaugeWidget
                        ? 'bg-[var(--vds-primary)] justify-end'
                        : 'bg-[var(--vds-outline2)] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCheerWidget((prev) => !prev)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[10px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] hover:border-[var(--vds-outline2)] flex items-center justify-between gap-2 transition-colors cursor-pointer break-keep text-left"
                >
                  <span className="flex items-center gap-2 text-[12px] font-bold text-[var(--vds-on-view1)]">
                    <Heart className="w-3.5 h-3.5 text-[var(--vds-primary)] shrink-0" />
                    방문자 공감 버튼
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      showCheerWidget
                        ? 'bg-[var(--vds-primary)] justify-end'
                        : 'bg-[var(--vds-outline2)] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white" />
                  </span>
                </button>
              </div>
            </div>

            {/* Bento 3: 스마트 링크 정리 & 인라인 수정 */}
            <div className="lg:col-span-2 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[14px] p-5 space-y-3">
              <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] border border-[var(--vds-outline1)] flex items-center justify-center">
                <Search className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-extrabold text-[var(--vds-on-view1)]">
                카테고리 · 태그 검색 &amp; 인라인 수정
              </h3>
              <p className="text-[13px] leading-[1.55] text-[var(--vds-on-view2)]">
                링크가 많아져도 카테고리 칩, #태그, 즐겨찾기 필터로 원하는
                링크를 즉시 찾고, 모달 이동 없이 카드 안에서 바로 수정할 수
                있어요.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view2)]">
                  <Pencil className="w-3 h-3 text-[var(--vds-primary)]" />
                  인라인 편집
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view2)]">
                  <Star className="w-3 h-3 text-[var(--vds-warning)]" />
                  즐겨찾기
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view2)]">
                  <Database className="w-3 h-3 text-[var(--vds-primary)]" />
                  샘플 6종 지원
                </span>
              </div>
            </div>

            {/* Bento 4: 다크 & 라이트 테마 즉시 체험 */}
            <div className="lg:col-span-2 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[14px] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] border border-[var(--vds-outline1)] flex items-center justify-center">
                  {isDark ? (
                    <Moon className="w-4 h-4" />
                  ) : (
                    <Sun className="w-4 h-4" />
                  )}
                </div>
                <h3 className="text-[16px] font-extrabold text-[var(--vds-on-view1)]">
                  다크 · 라이트 모드 1:1 지원
                </h3>
                <p className="text-[13px] leading-[1.55] text-[var(--vds-on-view2)]">
                  시그니처 오렌지와 헤어라인 경계로 낮에도 밤에도 눈이 편안한
                  가독성을 제공합니다.
                </p>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                className="w-full min-h-[42px] px-3.5 rounded-[10px] bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] hover:border-[var(--vds-primary)] text-[12px] font-bold text-[var(--vds-on-view1)] inline-flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {isDark ? (
                    <Sun className="w-4 h-4 text-[var(--vds-warning)]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[var(--vds-primary)]" />
                  )}
                  <span>
                    {isDark ? '라이트 모드로 미리보기' : '다크 모드로 미리보기'}
                  </span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--vds-on-view3)]" />
              </button>
            </div>

            {/* Bento 5: 깔끔한 공개 URL & 반응형 레이아웃 */}
            <div className="md:col-span-2 lg:col-span-2 bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[14px] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] border border-[var(--vds-outline1)] flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="text-[16px] font-extrabold text-[var(--vds-on-view1)]">
                  로그인 없이 열리는 공개 페이지
                </h3>
                <p className="text-[13px] leading-[1.55] text-[var(--vds-on-view2)]">
                  방문자는 로그인 없이{' '}
                  <code className="px-1.5 py-0.5 rounded bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[12px] font-mono text-[var(--vds-on-view-primary)] break-all">
                    /{effectiveHandle}
                  </code>
                  에서 내 링크를 바로 열어보고 응원할 수 있습니다.
                </p>
              </div>

              <div className="flex items-center justify-between px-3 py-2 rounded-[10px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[12px]">
                <span className="font-mono text-[var(--vds-on-view2)] truncate">
                  /{effectiveHandle}
                </span>
                <span className="text-[11px] font-bold text-[var(--vds-success)] shrink-0">
                  공개 공유 가능
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. BOTTOM CTA SECTION                                        */}
      {/* ============================================================ */}
      <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] rounded-[16px] overflow-hidden">
          <div className="h-1 w-full bg-[var(--vds-primary)]" />
          <div className="p-6 sm:p-10 text-center space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--vds-primary-container)] border border-[var(--vds-outline1)] text-[12px] font-bold text-[var(--vds-on-view-primary)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>샘플 링크 6개 원클릭 체험 지원</span>
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-[22px] sm:text-[28px] font-extrabold text-[var(--vds-on-view1)] tracking-tight">
                오늘, 나만의 첫 링크 허브를 열어보세요
              </h2>
              <p className="text-[13px] sm:text-[15px] leading-[1.55] text-[var(--vds-on-view2)]">
                빈 화면이 막막하다면 로그인 직후 샘플 데이터 6개를 한 번에
                불러와 내 링크로 바꿔보세요.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onLogin}
                disabled={isAuthActionLoading}
                className="min-h-[48px] px-6 py-2.5 bg-[var(--vds-primary)] hover:bg-[var(--vds-primary-hover)] text-[var(--vds-on-primary)] rounded-[10px] text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 break-keep text-center leading-snug"
              >
                {isAuthActionLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <GoogleIcon className="w-4 h-4 bg-white rounded-full p-0.5 shrink-0" />
                )}
                <span>Google로 무료 시작하기</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <Link
                href="/login"
                className="min-h-[48px] px-5 py-2.5 bg-[var(--vds-surface1)] border border-[var(--vds-outline2)] hover:border-[var(--vds-primary)] text-[var(--vds-on-view1)] rounded-[10px] text-[14px] font-bold inline-flex items-center justify-center transition-colors break-keep text-center leading-snug"
              >
                로그인 안내 페이지
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
