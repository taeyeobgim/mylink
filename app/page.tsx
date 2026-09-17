'use client';

import React, { useState, useEffect } from 'react';

export default function ProfilePage() {
  const [likes, setLikes] = useState<number>(0);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [dDay, setDDay] = useState<string>('D-149');

  useEffect(() => {
    // 2026-09-14 기준 D-149에 해당하는 전역 예정일 (2027년 2월 10일)
    const targetDate = new Date('2027-02-10T00:00:00');
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      setDDay(`D-${diffDays}`);
    } else if (diffDays === 0) {
      setDDay('D-Day (전역 축하합니다!)');
    } else {
      setDDay(`전역 +${Math.abs(diffDays)}일`);
    }
  }, []);

  const handleLike = () => {
    if (!isLiked) {
      setLikes((prev) => prev + 1);
      setIsLiked(true);
    } else {
      setLikes((prev) => prev - 1);
      setIsLiked(false);
    }
  };

  const handleCopy = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 font-sans">
      {/* 배경 장식 원형 그래디언트 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      {/* 중앙 정렬 메인 프로필 카드 */}
      <div className="relative w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6 transform transition-all hover:border-slate-700">
        
        {/* 상태 배지 (실시간 D-Day) */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-bold text-emerald-400 tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          {dDay}
        </div>

        {/* 프로필 아바타 */}
        <div className="relative mx-auto w-28 h-28">
          <div className="w-full h-full rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 p-1 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-3xl font-extrabold text-white tracking-wider">
              태엽
            </div>
          </div>
          <div className="absolute bottom-0 right-0 p-2 bg-slate-950 border border-slate-700 rounded-full shadow text-emerald-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        {/* 이름 */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-white tracking-tight">김태엽</h1>
          <p className="text-slate-400 text-sm font-medium">대한민국 장병 / 개인 프로필</p>
        </div>

        {/* 핵심 소개글 */}
        <div className="relative px-6 py-5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-inner">
          <span className="absolute -top-3 left-4 text-2xl text-emerald-500/40 font-serif font-bold">“</span>
          <p className="text-2xl font-black text-emerald-400 tracking-wide">
            전역시켜줘
          </p>
          <span className="absolute -bottom-4 right-4 text-2xl text-emerald-500/40 font-serif font-bold">”</span>
        </div>

        {/* 전역 상태 프로그레스 바 */}
        <div className="space-y-2 text-left bg-slate-950/40 p-4 rounded-xl border border-slate-800/80">
          <div className="flex justify-between text-xs text-slate-400 font-medium">
            <span>전역 갈망 지수</span>
            <span className="text-emerald-400 font-bold">99.9%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2.5 rounded-full w-[99.9%] animate-pulse" />
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={handleLike}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 ${
              isLiked
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-lg shadow-rose-500/10'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-750 border border-slate-700/60'
            }`}
          >
            <svg
              className={`w-5 h-5 transition-transform ${isLiked ? 'scale-110 fill-rose-500 stroke-rose-500' : 'fill-none stroke-current'}`}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.684a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span>{isLiked ? '응원 완료' : '전역 응원'}</span>
            {likes > 0 && <span className="ml-0.5 text-xs bg-slate-900 px-2 py-0.5 rounded-full">{likes}</span>}
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {copied ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                />
              )}
            </svg>
            <span>{copied ? '복사 완료!' : '프로필 공유'}</span>
          </button>
        </div>

        {/* 푸터 */}
        <p className="text-xs text-slate-500 pt-2">
          © {new Date().getFullYear()} 김태엽 • All rights reserved.
        </p>

      </div>
    </main>
  );
}
