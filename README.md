# 🔗 마이링크 (MyLink)

> 단 하나의 링크로 크리에이터의 모든 채널과 콘텐츠를 연결하고, 실시간 클릭 통계까지 한눈에 확인하는 **Next.js & Firebase 기반 링크인바이오(Link-in-Bio) 웹 애플리케이션**입니다.

---

## 📌 프로젝트 소개

**MyLink**는 개인 포트폴리오, 소셜 채널, 블로그, 자주 쓰는 링크들을 하나의 깔끔한 프로필 허브 페이지(`/[displayName]`)로 묶어 공유할 수 있는 서비스입니다.  
단순한 링크 목록을 넘어 **고유 핸들(Display Name) 관리**, **상태 지수·D-Day·공감 위젯 커스터마이징**, **방문자 클릭/응원 인터랙션**, **Recharts 기반 통계 대시보드**, **프로필별 동적 Open Graph 이미지 생성**까지 풀스택 웹 서비스로 구현되어 있습니다.

---

## ✨ 주요 기능

### 1. 인터랙티브 랜딩 & 개인 링크 대시보드 (`/`)
- **인터랙티브 서비스 프리뷰**: 비로그인 상태에서는 개발자·디자이너·크리에이터 페르소나를 전환하며 링크 검색, 클릭 카운트, 공감 버튼을 직접 체험할 수 있는 랜딩 페이지를 제공합니다.
- **링크 CRUD 관리**: 새 링크 추가 모달, 카드 내 **인라인 수정**, 삭제 확인 모달을 통해 빠르고 직관적으로 링크를 관리합니다.
- **편의 기능**:
  - `http(s)://` 누락 시 자동 프로토콜 보정 및 Google Favicon 자동 추출
  - 제목·설명·태그(`#tag`) 기반 실시간 검색 및 카테고리·즐겨찾기 필터링
  - 초기 사용자를 위한 샘플 링크 일괄 등록(시딩) 및 원클릭 URL 복사

### 2. 나만의 공개 프로필 허브 (`/[displayName]`)
- **고유 핸들 라우팅**: 2~20자 `displayName` 기반의 개인 전용 URL(`https://도메인/닉네임`)을 발급합니다.
- **트랜잭션 기반 중복 방지**: Firestore `displayNames` 인덱스 컬렉션과 트랜잭션을 사용해 대소문자 구분 없이 핸들 중복을 방지하고 실시간 사용 가능 여부를 검사합니다.
- **프로필 위젯 커스터마이징**:
  - **상태 지수 게이지**: 라벨과 0~100% 진행률 바 표시
  - **D-Day 뱃지**: 목표 날짜(`YYYY-MM-DD`) 기준 `D-N`, `D-DAY`, `D+N` 자동 계산
  - **방문자 공감 버튼**: 커스텀 문구와 누적 공감 수(`cheerCount`) 토글
- **방문자 인터랙션**: 링크 클릭 및 마우스 휠(가운데 버튼) 클릭 시 클릭 수(`clicks`)를 기록하며, 원클릭 프로필 공유를 지원합니다.

### 3. 클릭 통계 & 애널리틱스 (`/stats`)
- **핵심 지표 요약(KPI)**: 전체 링크 수, 누적 클릭 수, 링크당 평균 클릭 수, 즐겨찾기 링크 수를 한눈에 확인할 수 있습니다.
- **데이터 시각화 (Recharts)**:
  - 상위 링크(Top 8) 클릭 수 막대 차트
  - 카테고리별 클릭 비중 도넛 차트 및 점유율 분석
  - 카테고리 필터링 및 클릭 순위별 링크 랭킹 제공

### 4. 동적 Open Graph 이미지 & SEO
- **동적 프로필 OG 카드 (`/[displayName]/opengraph-image`)**: 사용자 이름, 직함, 소개글, 아바타, D-Day, 상위 인기 링크와 누적 클릭 수를 반영한 1200×630 소셜 공유 이미지를 서버에서 동적으로 생성합니다.
- **검색 엔진 최적화**: 페이지별 동적 메타데이터(`generateMetadata`), `robots.txt`, `sitemap.xml` 및 로컬 Pretendard 폰트 렌더링을 지원합니다.

### 5. UI/UX & 보안
- **VDS 디자인 토큰 & 다크/라이트 모드**: Tailwind CSS v4와 shadcn/ui 기반의 반응형 UI를 제공하며, 기본 다크 모드 및 실시간 테마 전환을 지원합니다.
- **Google OAuth & Firestore 보안 규칙**: Firebase Authentication(Google 로그인)과 세밀하게 검증된 `firestore.rules`를 통해 본인 데이터만 수정·삭제할 수 있으며, 방문자의 `clicks`(+1) 및 `cheerCount`(±1) 증감만 안전하게 허용합니다.

---

## 🛠️ 기술 스택

| 분류 | 기술 |
| :--- | :--- |
| **Framework & Language** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide React |
| **State & Data Fetching** | TanStack React Query v5 |
| **Charts** | Recharts |
| **Backend & Auth** | Firebase v13 (Authentication, Cloud Firestore, Analytics) |
| **OG & Typography** | Next.js `ImageResponse` (`next/og`), Pretendard |

---

## 📁 프로젝트 구조

```text
mylink/
├── app/
│   ├── [displayName]/
│   │   ├── opengraph-image.tsx   # 사용자별 동적 OG 이미지 생성
│   │   ├── not-found.tsx         # 존재하지 않는 프로필 안내 페이지
│   │   └── page.tsx              # 공개 프로필 허브 (SSR 메타데이터 + CSR 뷰)
│   ├── login/page.tsx            # Google 로그인 안내 및 리다이렉트 페이지
│   ├── stats/page.tsx            # 링크 클릭 통계 & 애널리틱스 대시보드
│   ├── opengraph-image.tsx       # 기본 서비스 OG 이미지
│   ├── layout.tsx                # 루트 레이아웃 및 전역 메타데이터
│   ├── page.tsx                  # 홈 (랜딩 페이지 / 내 링크 대시보드)
│   ├── robots.ts                 # robots.txt 생성
│   └── sitemap.ts                # sitemap.xml 생성
├── components/
│   ├── ui/                       # shadcn/ui 기본 컴포넌트 (button, card, chart)
│   ├── AppHeader.tsx             # 공통 상단 내비게이션, 계정 메뉴, 테마 토글
│   ├── HomeClient.tsx            # 로그인 사용자 링크 관리 대시보드
│   ├── LandingPage.tsx           # 비로그인 인터랙티브 서비스 소개 페이지
│   ├── LoginClient.tsx           # Google 로그인 화면
│   ├── ProfileEditModal.tsx      # 프로필·핸들·위젯 설정 모달
│   ├── PublicProfileClient.tsx   # 방문자용 공개 프로필 화면
│   ├── StatsCharts.tsx           # Recharts 막대/도넛 차트 컴포넌트
│   └── StatsClient.tsx           # 통계 페이지 컨테이너
├── hooks/
│   └── useMyLinkQueries.ts       # TanStack Query 커스텀 훅 및 낙관적 업데이트
├── lib/
│   ├── firebase.ts               # Firebase 앱, Auth, Firestore, Analytics 초기화
│   ├── links.ts                  # 링크 CRUD, 파비콘 추출, 클릭수 증가 로직
│   ├── profile.ts                # 프로필 조회, 트랜잭션 핸들 예약, D-Day 계산
│   ├── og.ts                     # OG 이미지 폰트 로더 및 프로필 데이터 조회
│   └── seo.ts                    # 메타데이터 빌더 및 URL 해석 유틸리티
├── data/
│   └── links.ts                  # LinkItem 타입 및 초기 샘플 링크 데이터
├── assets/fonts/                 # OG 이미지 렌더링용 Pretendard OTF 폰트
└── firestore.rules               # Firestore 컬렉션별 접근 제어 및 스키마 검증 규칙
```

---

## 🗄️ Firestore 데이터 모델

- **`users/{userId}`**: 사용자 프로필 정보 (`displayName`, `displayNameLower`, `title`, `bio`, `photoURL`, `websiteUrl`, 상태 지수/D-Day/공감 버튼 설정, `cheerCount` 등)
- **`users/{userId}/links/{linkId}`**: 사용자별 등록 링크 서브컬렉션 (`title`, `description`, `url`, `category`, `tags`, `favicon`, `isFavorite`, `createdAt`, `clicks`)
- **`displayNames/{nameKey}`**: URL 인코딩된 소문자 핸들 기준 중복 방지 및 공개 프로필 조회용 인덱스 (`uid`, `displayName`, `displayNameLower`, `updatedAt`)

---

## 🚀 시작하기

### 1. 레포지토리 클론
```bash
git clone https://github.com/taeyeobgim/mylink.git
cd mylink
```

### 2. 패키지 설치
```bash
npm install
```

### 3. 환경 변수 설정
프로젝트 루트에 `.env.local` 파일을 생성하고 Firebase 콘솔에서 발급받은 설정값을 입력합니다. (`.env.example` 참고)

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

# 선택: 배포 도메인 (Canonical URL, sitemap, OG 메타데이터 기준 주소)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **참고**: Firebase 콘솔에서 **Authentication (Google 로그인)** 활성화 및 프로젝트의 `firestore.rules` 배포가 필요합니다.

### 4. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인할 수 있습니다.

### 5. 주요 스크립트
```bash
npm run dev     # 개발 서버 실행
npm run build   # 프로덕션 빌드
npm run start   # 프로덕션 서버 실행
npm run lint    # ESLint 검사
```

---

## 📄 라이선스

© 2026 김태엽 (Taeyeob Gim). All rights reserved.
