# [PRD] 마이링크 (MyLink) 제품 요구사항 정의서

- **문서 버전**: v1.1.0
- **작성 일자**: 2026-10-25
- **제품명**: 마이링크 (MyLink)
- **대상 단계**: MVP (Minimum Viable Product)
- **작성 상태**: 승인 완료 (더미 데이터 명세 반영)

---

## 1. 제품 개요 및 비전 (Product Overview & Vision)

### 1.1 비전 (Vision)
> **"단 하나의 링크로 크리에이터의 모든 매력과 콘텐츠를 연결합니다."**  
> 마이링크는 인스타그램, 틱톡, 유튜브 등 다양한 채널에서 활동하는 크리에이터가 자신의 디지털 정체성을 감각적으로 표현하고, 팔로워를 원하는 콘텐츠로 매끄럽게 전환시키는 한국형 차세대 멀티링크(Link-in-bio) 서비스입니다.

### 1.2 배경 및 해결하려는 문제 (Problem Statement)
1. **소셜 플랫폼의 1개 링크 제약**: 인스타그램, 틱톡 등 대다수 SNS 프로필 바이오(Bio)에는 웹 링크를 1개만 등록할 수 있어 다채로운 콘텐츠 및 채널을 동시에 홍보하기 어렵습니다.
2. **해외 서비스의 한계**: 기존 링크트리(Linktree) 등 외산 솔루션은 한글 폰트 지원 미흡, 로딩 속도 저하, 국내 트렌드에 맞는 감각적인 테마 부족 문제가 존재합니다.
3. **분석 데이터 부족**: 단순 링크 연결에 그치지 않고, 어떤 SNS 채널(인스타 vs 틱톡 vs 유튜브)에서 유입되었고 어떤 링크가 실제 클릭으로 이어졌는지 직관적으로 파악할 수 있는 크리에이터 친화적 분석 도구가 부재합니다.

### 1.3 초기 비즈니스 전략 (Business Strategy)
- **초기 100% 전면 무료 (Free-first Viral Growth)**: 가입 및 모든 핵심 기능(미디어 임베드, 테마 커스텀, 실시간 통계)을 무료로 제공하여 진입 장벽을 완전히 제거하고, 국내 크리에이터 생태계 내 빠른 바이럴 확산과 시장 점유율 확보에 집중합니다.
- **향후 로드맵 기반 수익화**: 충분한 액티브 크리에이터 확보 후 맞춤형 커스텀 도메인, 고급 마케팅 픽셀, 크리에이터 후원/커머스 판매 연동 시 수수료 모델 등 단계적 유료화(Pro 플랜)를 전개합니다.

---

## 2. 타깃 사용자 페르소나 (Target Persona)

| 구분 | 주요 페르소나: 크리에이터 지은 (25세) |
| :--- | :--- |
| **활동 영역** | 뷰티/일상 인스타그램 인플루언서 (팔로워 3.5만), 유튜브 브이로그 운영 |
| **주요 니즈** | 최신 유튜브 영상 홍보, 자주 묻는 화장품 공구 링크 안내, 음원/플레이리스트 공유 |
| **Pain Points** | 복잡한 개발이나 디자인 툴을 다루지 못함. 모바일에서 3분 만에 예쁘게 프로필을 꾸미고 싶고, 팔로워들이 실제로 링크를 얼마나 눌렀는지 매일 확인하고 싶음. |
| **핵심 가치** | 직관적인 모바일 프리뷰 편집, 감각적인 프리셋 테마, 실시간 유입 분석 |

---

## 3. 핵심 성공 지표 (Key Performance Indicators)

```mermaid
flowchart LR
    A["크리에이터 가입"] --> B["프로필 발행 (링크 3개+ 등록)"]
    B --> C["프로필 바이오 등록 & 외부 유입 발생"]
    C --> D["방문자 링크 클릭 (CTR 25%+)"]
    D --> E["'나도 만들기' 버튼 통한 오가닉 바이럴"]
```

1. **North Star Metric**: **주간 활성 프로필 방문자 수 (WAU Profile Visitors)**
2. **크리에이터 활성화율**: 가입 후 24시간 이내 링크 3개 이상 등록 및 첫 프로필 발행 완료율 70% 이상
3. **오가닉 전환율 (Viral Loop)**: 프로필 하단 "Made with 마이링크" 뱃지를 통한 신규 크리에이터 가입 전환율 3% 이상
4. **평균 링크 클릭률 (CTR)**: 방문자 대비 링크 클릭 비율 25% 이상 유지

---

## 4. 기능 요구사항 명세 (Functional Requirements - MVP)

### 4.1 계정 및 프로필 관리 (Account & Handle)
- **간편 소셜 로그인**: 카카오, 구글, 이메일/비밀번호 가입 지원.
- **고유 핸들(URL) 선점**: 
  - 영문 소문자, 숫자, 언더스코어(`_`), 마침표(`.`) 조합의 3~20자 고유 식별자 설정 (예: `mylink.kr/jieun`).
  - 중복 체크 실시간 검증 및 즉각 선점.
- **프로필 기본 정보**:
  - 프로필 이미지 업로드 (자동 1:1 크롭 및 WebP 압축).
  - 프로필 타이틀(닉네임/채널명, 최대 30자) 및 바이오(소개글, 최대 120자).

### 4.2 링크 및 콘텐츠 블록 빌더 (Link & Block Builder)
크리에이터가 직관적인 드래그 앤 드롭으로 블록 순서를 변경하고 즉시 반영할 수 있는 에디터 환경을 제공합니다.

| 블록 유형 | 기능 상세 | 비고 |
| :--- | :--- | :--- |
| **텍스트/버튼 링크** | - 제목, URL, 썸네일 아이콘 설정<br>- 링크 온/오프 토글 스위치 (임시 비활성화 가능)<br>- 애니메이션 강조 효과 (부드러운 흔들림/펄스 옵션) | 기본 블록 |
| **유튜브 미디어 임베드** | - 유튜브 영상 URL 입력 시 자동 메타데이터 추출<br>- 페이지 내 인라인(Inline) 영상 재생기 또는 팝업 모달 재생 지원 | 크리에이터 핵심 기능 |
| **음원 플레이어 임베드** | - Spotify / SoundCloud / Apple Music 등 음원 링크 삽입 시 재생 위젯 렌더링 | 감성 크리에이터 타깃 |
| **SNS 채널 아이콘 바** | - Instagram, TikTok, YouTube, X(Twitter), Threads, 치지직, 네이버 블로그, 이메일<br>- 프로필 상단 또는 최하단 고정 배치 지원 | 소셜 연결 허브 |

### 4.3 테마 및 디자인 커스터마이징 (Design & Customization)
- **큐레이션 프리셋 테마 (8종)**:
  - 감성적인 미니멀, 다크 네온, 파스텔 감성, Y2K 레트로 등 크리에이터 취향 맞춤형 프리셋 제공.
- **세부 비주얼 커스텀**:
  - 배경: 단색 컬러 피커, 부드러운 듀오톤 그라데이션 프리셋 지원.
  - 버튼 스타일: 라운드(Full Rounded), 모던(Soft Rounded), 엣지(Sharp Rect), 아웃라인(Outline) 중 선택.
  - 폰트 선택: 가독성 높은 한국어 웹폰트(Pretendard, 에스코어드림, 나눔스퀘어네오) 및 영문 세리프/산세리프 폰트 5종 제공.
- **실시간 모바일 뷰어(Live Preview)**:
  - 데스크톱 관리자 화면 우측에 스마트폰 목업 프레임을 상시 노출하여 수정 사항이 1초 내로 실시간 반영됨.

### 4.4 실시간 퍼포먼스 애널리틱스 (Creator Analytics)
크리에이터가 별도의 복잡한 GA 연동 없이도 한눈에 알 수 있는 시각적 대시보드를 제공합니다.

1. **핵심 요약 카드**:
   - 총 조회수 (Page Views)
   - 순 방문자 수 (Unique Visitors)
   - 총 링크 클릭 수 (Total Clicks)
   - 평균 클릭률 (CTR = Clicks / Views * 100)
2. **트래픽 유입 채널 분석 (Referrer Tracking)**:
   - 인스타그램(Instagram 인앱 브라우저), 틱톡(TikTok), 유튜브(YouTube), X, 직접 접속(Direct) 등 유입 도메인/리퍼러 자동 분류 파이 차트 제공.
3. **링크별 성과 순위 (Top Performing Links)**:
   - 등록된 링크별 개별 클릭수 및 기여도 시각화 바 차트.
4. **기간 필터**:
   - 오늘(Today), 최근 7일, 최근 30일 간편 토글.

### 4.5 공개 프로필 뷰어 (Public Bio-Page)
- **극대화된 로딩 속도**: 모바일 네트워크 환경을 고려하여 초기 로딩(LCP) 1초 미만 목표.
- **반응형 디자인**: 모바일 세로 비율(360px~480px)을 기본 컨테이너로 삼아 데스크톱에서도 중앙에 모바일 레이아웃 유지.
- **SEO & 소셜 공유 최적화**:
  - 카카오톡, 인스타그램 DM, 슬랙 등 링크 공유 시 프로필 사진과 소개글이 완벽하게 반영되는 동적 Open Graph(OG) 메타태그 생성.
- **바이럴 뱃지**: 페이지 하단 `Made with 마이링크` 링크 배너 노출.

---

## 5. 사용자 흐름 및 정보 구조 (User Flow & IA)

### 5.1 관리자(크리에이터) 핵심 플로우

```mermaid
flowchart TD
    Start(["방문 (mylink.kr)"]) --> Login["소셜 로그인 (카카오/구글)"]
    Login --> Handle["고유 핸들 입력 (@username)"]
    Handle --> Dashboard["대시보드 진입"]
    
    subgraph EditMode ["링크 & 프로필 편집 (Live Preview)"]
        Dashboard --> AddLink["링크 블록 추가 (URL/미디어)"]
        Dashboard --> ChangeTheme["테마 & 디자인 선택"]
        AddLink --> Reorder["드래그 앤 드롭 순서 변경"]
    end
    
    Reorder --> Publish["프로필 링크 복사 (mylink.kr/@username)"]
    Publish --> Share["인스타그램/SNS 바이오에 등록"]
    Share --> Analytics["대시보드 > 실시간 통계 모니터링"]
```

---

## 6. 시스템 아키텍처 및 데이터 모델 (System Architecture & Data Model)

### 6.1 권장 기술 스택 (Recommended Tech Stack)

```mermaid
graph TD
    Client["모바일/웹 클라이언트 (Next.js 15 App Router)"]
    Edge["Edge Network & Caching (Vercel Edge / Cloudflare)"]
    Backend["Next.js Route Handlers / Server Actions"]
    DB[("Supabase PostgreSQL (RLS)")]
    Storage[("Supabase Storage (Avatars/Thumbnails)")]

    Client --> Edge
    Edge --> Backend
    Backend --> DB
    Backend --> Storage
```

- **Frontend & App Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling & UI Components**: Tailwind CSS, Radix UI (shadcn/ui), Lucide Icons, Framer Motion (부드러운 애니메이션)
- **Drag & Drop**: `@dnd-kit/core`, `@dnd-kit/sortable`
- **Charts & Data Viz**: Recharts (통계 대시보드)
- **Backend & Database**: Supabase (PostgreSQL 15+, Row Level Security 적용)
- **인증 (Auth)**: Supabase Auth (OAuth: Google, Kakao + Email Magic Link)
- **이미지 스토리지**: Supabase Storage + 클라이언트 자동 리사이징(browser-image-compression)
- **배포 & 엣지 최적화**: Vercel (Edge Middleware를 통한 유입 경로/클릭 이벤트 비동기 배치 수집)

### 6.2 데이터베이스 스키마 설계 (ERD)

```mermaid
erDiagram
    USERS ||--o{ PROFILES : owns
    PROFILES ||--o{ LINKS : contains
    PROFILES ||--o{ THEMES : uses
    PROFILES ||--o{ PAGE_VIEWS : records
    LINKS ||--o{ LINK_CLICKS : records

    USERS {
        uuid id PK
        string email
        timestamp created_at
    }

    PROFILES {
        uuid id PK
        uuid user_id FK
        string handle UK "고유 URL 핸들"
        string title "프로필 타이틀"
        string bio "소개글"
        string avatar_url "프로필 이미지"
        jsonb social_links "SNS 계정 모음"
        uuid theme_id FK
        boolean is_published
        timestamp updated_at
    }

    LINKS {
        uuid id PK
        uuid profile_id FK
        string type "link | youtube | audio"
        string title "링크 제목"
        string url "대상 URL"
        string thumbnail_url
        integer position "정렬 순서"
        boolean is_active "활성화 여부"
        jsonb metadata "임베드 메타데이터"
    }

    THEMES {
        uuid id PK
        string name "테마명"
        string bg_type "color | gradient"
        string bg_value "배경색/그라디언트 코드"
        string text_color "텍스트 컬러"
        string button_style "rounded | sharp | outline"
        string button_bg "버튼 배경색"
        string button_text "버튼 텍스트색"
        string font_family "지정 폰트"
        boolean is_preset "기본 프리셋 여부"
    }

    PAGE_VIEWS {
        bigint id PK
        uuid profile_id FK
        string referrer "유입 도메인"
        string device "mobile | desktop"
        string ip_hash "익명화 식별자"
        timestamp viewed_at
    }

    LINK_CLICKS {
        bigint id PK
        uuid link_id FK
        uuid profile_id FK
        string referrer "유입 도메인"
        timestamp clicked_at
    }
```

### 6.3 프로토타입 및 개발용 더미 데이터 명세 (Mock / Dummy Data Specification)
초기 UI 개발, 컴포넌트 렌더링 검증, 스토리북 및 프로토타입 테스트 시 사용할 표준 링크 더미 데이터셋입니다.

#### TypeScript 인터페이스
```typescript
export interface LinkItem {
  id: number | string;
  title: string;
  description: string;
  url: string;
  category: string;
  tags: string[];
  favicon?: string;
  isFavorite: boolean;
  createdAt: string;
}
```

#### 더미 데이터셋 (JSON)
```json
[
  {
    "id": 1,
    "title": "Google",
    "description": "전 세계 정보 검색 및 구글 서비스 바로가기",
    "url": "https://www.google.com",
    "category": "검색",
    "tags": ["검색엔진", "포털", "IT"],
    "favicon": "https://www.google.com/favicon.ico",
    "isFavorite": true,
    "createdAt": "2026-01-15T09:30:00Z"
  },
  {
    "id": 2,
    "title": "GitHub",
    "description": "오픈소스 및 소프트웨어 개발 협업 플랫폼",
    "url": "https://github.com",
    "category": "개발",
    "tags": ["Git", "코드", "오픈소스"],
    "favicon": "https://github.githubassets.com/favicons/favicon.ico",
    "isFavorite": true,
    "createdAt": "2026-02-01T14:20:00Z"
  },
  {
    "id": 3,
    "title": "MDN Web Docs",
    "description": "웹 표준 및 HTML, CSS, JavaScript 공식 문서",
    "url": "https://developer.mozilla.org",
    "category": "개발",
    "tags": ["문서", "웹개발", "레퍼런스"],
    "favicon": "https://developer.mozilla.org/favicon.ico",
    "isFavorite": false,
    "createdAt": "2026-02-10T11:00:00Z"
  },
  {
    "id": 4,
    "title": "Notion",
    "description": "올인원 워크스페이스 및 메모·협업 도구",
    "url": "https://www.notion.so",
    "category": "생산성",
    "tags": ["메모", "노트", "협업"],
    "favicon": "https://www.notion.so/images/favicon.ico",
    "isFavorite": true,
    "createdAt": "2026-02-18T16:45:00Z"
  },
  {
    "id": 5,
    "title": "Figma",
    "description": "웹 기반 인터페이스 디자인 및 프로토타이핑 툴",
    "url": "https://www.figma.com",
    "category": "디자인",
    "tags": ["UI/UX", "디자인", "프로토타입"],
    "favicon": "https://static.figma.com/app/icon/1/favicon.ico",
    "isFavorite": false,
    "createdAt": "2026-03-05T08:10:00Z"
  },
  {
    "id": 6,
    "title": "YouTube",
    "description": "동영상 시청 및 공유 플랫폼",
    "url": "https://www.youtube.com",
    "category": "미디어",
    "tags": ["동영상", "엔터테인먼트", "음악"],
    "favicon": "https://www.youtube.com/favicon.ico",
    "isFavorite": false,
    "createdAt": "2026-03-12T20:15:00Z"
  }
]
```

---

## 7. 비기능적 요구사항 (Non-Functional Requirements)

1. **성능 (Performance)**
   - 공개 프로필 페이지는 Next.js ISR(Incremental Static Regeneration) 또는 Edge Caching을 적용하여 **TTFB 200ms 이하, FCP 0.8초 이하**를 달성합니다.
   - 트래픽 폭주(인플루언서 스토리 업로드 시 수만 명 동시 접속) 시에도 DB 직접 쿼리를 최소화하고 정적 캐시로 트래픽을 방어합니다.
2. **개인정보 보호 및 보안 (Security & Privacy)**
   - Supabase Row Level Security(RLS)를 활성화하여 본인 프로필 및 링크만 CUD(생성/수정/삭제) 가능하도록 철저히 격리합니다.
   - 통계 수집 시 방문자의 개인 식별 정보(PII)는 저장하지 않으며, 일별 방문자 구분을 위한 IP는 Salted Hash 처리하여 익명화 저장합니다.
3. **모바일 사용성 (Mobile-first Usability)**
   - 크리에이터가 PC가 아닌 스마트폰 브라우저에서도 즉시 링크를 추가/수정할 수 있도록 모바일 터치 친화적 UI를 구축합니다.

---

## 8. 릴리즈 로드맵 및 향후 확장 계획 (Roadmap)

| 단계 | 목표 일정 | 핵심 마일스톤 및 기능 범위 |
| :---: | :---: | :--- |
| **Phase 1 (MVP)**<br>*현재 범위* | M1 ~ M2 | - 기본 계정/핸들 선점 시스템<br>- 텍스트 링크 + 유튜브/음원 임베드 + SNS 아이콘 바<br>- 프리셋 8종 및 기본 비주얼 커스텀<br>- 실시간 핵심 통계 대시보드 (PV, Clicks, Referrer)<br>- 100% 무료 런칭 & 오가닉 바이럴 루프 구축 |
| **Phase 2 (성장기)** | M3 ~ M4 | - 이메일 뉴스레터 / 팬 연락처 수집 폼 블록<br>- 프로필 배경 애니메이션 및 커스텀 이미지/GIF 업로드 지원<br>- 메타 픽셀 / 구글 태그 매니저(GTM) 연동 지원 |
| **Phase 3 (수익화)** | M5 ~ M6 | - **Pro 유료 플랜 출시**: 자체 커스텀 도메인(예: `jieun.me`), '마이링크' 워터마크 제거, VIP 테마<br>- **크리에이터 후원/커머스**: 토스페이먼츠 연동 간편 후원 및 디지털 파일 판매 수수료 모델 도입 |

---

## 9. 리스크 및 대응 방안 (Risks & Mitigation)

1. **유해 링크 및 피싱 악용 리스크**:
   - *대응*: Google Safe Browsing API 또는 정규식 필터를 적용하여 악성코드, 피싱, 성인물 도메인의 링크 등록을 실시간으로 차단하고 신고 기능을 운영합니다.
2. **트래픽 급증에 따른 통계 DB 과부하**:
   - *대응*: 뷰/클릭 이벤트를 발생 즉시 DB Row로 insert하지 않고, Vercel Edge Middleware 또는 Redis 버퍼(Upstash)를 통해 1분 단위 배치(Batch)로 합산 집계하여 DB 쓰기 비용을 90% 이상 절감합니다.
