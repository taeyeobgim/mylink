'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  ShieldAlert
} from 'lucide-react';
import { DUMMY_LINKS, PROFILE_INFO, LinkItem } from '../data/links';

function GithubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function MyLinkPage() {
  const [links, setLinks] = useState<LinkItem[]>(DUMMY_LINKS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 실시간 전역 D-Day 및 응원 하트
  const [dDay, setDDay] = useState<string>('D-계산중');
  const [likes, setLikes] = useState<number>(142);
  const [isLiked, setIsLiked] = useState<boolean>(false);

  useEffect(() => {
    // 2027년 2월 10일 전역 예정일 실시간 계산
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
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleLike = () => {
    if (!isLiked) {
      setLikes((prev) => prev + 1);
      setIsLiked(true);
      showToast('김태엽 님에게 전역 응원 하트가 전송되었습니다! (+1)');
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
      showToast('링크 주소가 복사되었습니다!');
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleShareProfile = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      showToast('프로필 공유 링크가 클립보드에 복사되었습니다.');
    }
  };

  const handleLinkClick = (id: number | string) => {
    setLinks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, clicks: (item.clicks || 0) + 1 } : item
      )
    );
  };

  const toggleFavorite = (id: number | string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLinks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const totalClicks = useMemo(() => {
    return links.reduce((acc, curr) => acc + (curr.clicks || 0), 0);
  }, [links]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100 antialiased py-8 px-4 flex flex-col items-center selection:bg-emerald-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 z-50 bg-emerald-500/90 backdrop-blur-md text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200 border border-emerald-400/40">
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container: PRD 4.5 모바일(380px~480px) 및 데스크톱 중앙 정렬 반응형 */}
      <div className="w-full max-w-md flex flex-col items-center">
        
        {/* 상단 김태엽 프로필 영역 */}
        <header className="w-full text-center flex flex-col items-center pt-2 pb-6">
          
          {/* 실시간 D-Day 뱃지 */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/15 border border-emerald-500/30 rounded-full text-xs font-bold text-emerald-400 tracking-wider mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Calendar className="w-3.5 h-3.5" />
            <span>전역 예정 {dDay} (2027.02.10)</span>
          </div>

          {/* 프로필 아바타 (태엽 이니셜) */}
          <div className="relative mb-3">
            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-emerald-500 via-teal-400 to-indigo-500 shadow-xl shadow-emerald-500/20">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-2xl font-black text-white tracking-widest border-2 border-slate-800">
                태엽
              </div>
            </div>
            <span className="absolute bottom-1 right-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-slate-900 shadow-sm" title="복무 중 활성" />
          </div>

          {/* 사용자 이름 및 핸들 */}
          <div className="flex items-center gap-1.5 mb-1">
            <h1 className="text-2xl font-black text-white tracking-tight">{PROFILE_INFO.name}</h1>
            <span className="text-xs bg-slate-800 text-emerald-400 font-semibold px-2 py-0.5 rounded-full border border-slate-700">
              {PROFILE_INFO.handle}
            </span>
          </div>

          <p className="text-xs text-slate-400 font-medium mb-3">
            {PROFILE_INFO.title}
          </p>

          {/* 핵심 슬로건 배너 */}
          <div className="w-full relative px-5 py-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl shadow-inner mb-3 text-center">
            <span className="absolute -top-2.5 left-4 text-emerald-400/30 text-xl font-serif">“</span>
            <p className="text-lg font-black text-emerald-400 tracking-wide">
              {PROFILE_INFO.slogan}
            </p>
            <span className="absolute -bottom-3 right-4 text-emerald-400/30 text-xl font-serif">”</span>

            {/* 전역 갈망 프로그레스 바 */}
            <div className="mt-2.5 space-y-1 text-left">
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>전역 갈망 지수</span>
                <span className="text-emerald-400 font-bold">99.9%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full w-[99.9%] animate-pulse" />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 px-2 leading-relaxed max-w-xs mb-4">
            {PROFILE_INFO.bio}
          </p>

          {/* SNS 및 프로필 액션 바 */}
          <div className="flex items-center gap-2 mb-4">
            <a
              href={PROFILE_INFO.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-2.5 rounded-full bg-slate-800 text-slate-300 hover:text-white shadow-sm border border-slate-700 hover:border-slate-500 transition-all hover:scale-105"
              title="GitHub 프로필"
            >
              <GithubIcon className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${PROFILE_INFO.socials.email}`}
              aria-label="Email"
              className="p-2.5 rounded-full bg-slate-800 text-slate-300 hover:text-emerald-400 shadow-sm border border-slate-700 hover:border-emerald-500/50 transition-all hover:scale-105"
              title="이메일 보내기"
            >
              <Mail className="w-4 h-4" />
            </a>
            <button
              onClick={handleLike}
              aria-label="전역 응원"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-bold transition-all hover:scale-105 cursor-pointer ${
                isLiked
                  ? 'bg-rose-500/20 border-rose-500 text-rose-400 shadow-rose-500/20'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-rose-400 hover:border-rose-500/50'
              }`}
              title="전역 응원하기"
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>전역 응원 {likes}</span>
            </button>
            <button
              onClick={handleShareProfile}
              aria-label="프로필 공유"
              className="p-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all hover:scale-105"
              title="프로필 주소 복사"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* 통계 요약 카드 (PRD 4.4) */}
          <div className="w-full grid grid-cols-2 gap-2 px-1">
            <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700/80 rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-slate-400 font-medium">진열된 링크</p>
                <p className="text-sm font-bold text-white">{links.length}개</p>
              </div>
            </div>
            <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700/80 rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-slate-400 font-medium">총 누적 클릭수</p>
                <p className="text-sm font-bold text-white">{totalClicks.toLocaleString()}회</p>
              </div>
            </div>
          </div>
        </header>

        {/* 컨트롤 패널: 검색 및 필터 */}
        <section className="w-full mb-4 space-y-2.5">
          {/* 검색창 */}
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="링크 제목, 태그, 설명 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-800/90 border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent shadow-xs transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                지우기
              </button>
            )}
          </div>

          {/* 카테고리 필터 칩 & 즐겨찾기 토글 */}
          <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 scrollbar-none">
            <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-xs'
                      : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowOnlyFavorites((prev) => !prev)}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 shrink-0 transition-all ${
                showOnlyFavorites
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-xs'
                  : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
              }`}
              title="즐겨찾기만 보기"
            >
              <Star className={`w-3 h-3 ${showOnlyFavorites ? 'fill-current' : ''}`} />
              <span>즐겨찾기</span>
            </button>
          </div>
        </section>

        {/* 링크 목록 진열 영역 (PRD 4.2 / 6.3 더미 데이터) */}
        <section className="w-full space-y-3 mb-8">
          {filteredLinks.length === 0 ? (
            <div className="bg-slate-800/50 rounded-2xl border border-dashed border-slate-700 p-8 text-center">
              <Globe className="w-8 h-8 text-slate-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-300">검색 조건에 맞는 링크가 없습니다.</p>
              <p className="text-xs text-slate-500 mt-1">다른 검색어나 카테고리를 선택해보세요.</p>
            </div>
          ) : (
            filteredLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleLinkClick(link.id)}
                className="group relative block bg-slate-800/80 hover:bg-slate-800 rounded-2xl border border-slate-700 hover:border-emerald-500/60 p-3.5 shadow-sm hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-3">
                  {/* 파비콘/아이콘 컨테이너 */}
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0 overflow-hidden group-hover:scale-105 transition-transform p-1.5">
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
                      <Globe className="w-5 h-5 text-emerald-400" />
                    )}
                  </div>

                  {/* 링크 메타데이터 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-bold text-white text-sm truncate group-hover:text-emerald-400 transition-colors">
                          {link.title}
                        </span>
                        <span className="text-[10px] font-medium bg-slate-900 text-emerald-400 px-1.5 py-0.5 rounded-md shrink-0 border border-slate-700">
                          {link.category}
                        </span>
                      </div>

                      {/* 즐겨찾기 토글 버튼 */}
                      <button
                        onClick={(e) => toggleFavorite(link.id, e)}
                        className="p-1 text-slate-500 hover:text-amber-400 transition-colors"
                        title={link.isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                      >
                        <Star className={`w-3.5 h-3.5 ${link.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                      {link.description}
                    </p>

                    {/* 태그 리스트 & 클릭 수 */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700/60 text-[11px] text-slate-500">
                      <div className="flex items-center gap-1 flex-wrap">
                        {link.tags.map((tag) => (
                          <span
                            key={tag}
                            className="bg-slate-900/80 text-emerald-400/90 text-[10px] px-1.5 py-0.5 rounded font-normal border border-slate-700/50"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {link.clicks !== undefined && (
                          <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                            <TrendingUp className="w-2.5 h-2.5 text-emerald-400" />
                            {link.clicks.toLocaleString()}
                          </span>
                        )}
                        <button
                          onClick={(e) => handleCopy(link.url, link.id, e)}
                          className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors"
                          title="URL 복사"
                        >
                          {copiedId === link.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </div>
                </div>
              </a>
            ))
          )}
        </section>

        {/* PRD 4.5 하단 바이럴 배너 (Made with 마이링크) */}
        <footer className="w-full text-center pb-8">
          <a
            href="https://mylink.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-300 shadow-sm hover:bg-slate-800 hover:text-emerald-400 hover:border-emerald-500/50 transition-all hover:scale-105"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Made with <strong>마이링크 (MyLink)</strong></span>
          </a>
          <p className="text-[11px] text-slate-500 mt-2">
            © {new Date().getFullYear()} 김태엽 (Taeyeob Gim) • All rights reserved.
          </p>
        </footer>

      </div>
    </main>
  );
}
