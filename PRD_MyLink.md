# [PRD] 마이링크 (MyLink) 제품 요구사항 정의서

- **문서 버전**: v1.3.0 (실사용자 페르소나 반영)
- **최종 수정 일자**: 2026-11-29
- **제품명**: 마이링크 (MyLink)
- **채택 디자인 시스템**: **클래스101 Vibrant Design System (VDS) 기반**
- **대상 단계**: MVP (Minimum Viable Product)
- **문서 상태**: 승인 완료 (순수 요구사항 및 시스템 아키텍처 명세)

---

## 1. 제품 개요 및 비전 (Product Overview & Vision)

### 1.1 비전 (Vision)
> **"단 하나의 링크로 크리에이터의 모든 채널과 콘텐츠를 연결합니다."**  
> 마이링크는 다양한 소셜 플랫폼에서 활동하는 크리에이터가 자신의 디지털 프로필을 직관적으로 구축하고, 방문자를 목적지로 전환시키는 한국형 차세대 멀티링크(Link-in-bio) 서비스입니다.

### 1.2 배경 및 해결 과제 (Problem Statement)
1. **단일 링크 제약 극복**: 인스타그램, 틱톡 등 대다수 SNS 프로필 바이오(Bio)의 1개 링크 제한을 해결하여 다중 채널 및 콘텐츠를 한 화면에 통합 허브로 제공합니다.
2. **국내 환경 최적화**: 한글 웹폰트 가독성 보장, 초고속 로딩(TTFB < 200ms), 한국 사용성에 최적화된 모바일 반응형 UI를 제공합니다.
3. **직관적인 성과 측정**: 유입 경로(인앱 브라우저, 외부 SNS)와 링크별 클릭 지표를 즉각 파악할 수 있는 실시간 애널리틱스를 내장합니다.

### 1.3 디자인 철학 및 VDS 채택
- **단일 히어로 컬러의 절제**: 시그니처 오렌지(`primary: oklch(0.685 0.211 41)` / `#ff5d00`) 하나로 모든 핵심 액션(CTA, 배지, 포커스)을 수렴합니다.
- **플랫 표면 및 헤어라인 구획**: 무거운 그림자나 입체 효과 대신 `5%` 및 `10%` 반투명 헤어라인(`outline1`, `outline2`)으로 경계를 분할합니다.
- **다크 모드 1급 시민 지원**: 92개 시맨틱 토큰이 라이트/다크 1:1 대응하여 완전한 시스템 테마 적응성을 제공합니다.
- **모바일 퍼스트 레이아웃**: 최소 44px 터치 타깃, 모바일 바텀시트 ↔ 데스크톱 센터 모달 적응형 뷰포트 컴포넌트를 지원합니다.

### 1.4 비즈니스 모델 및 운영 정책
- **초기 전면 무료 정책**: MVP 단계에서는 모든 핵심 기능(미디어 블록, 커스터마이징, 실시간 통계)을 무제한 무료 제공하여 오가닉 바이럴 확산에 집중합니다.
- **단계적 확장**: 향후 커스텀 도메인 연동, 외부 마케팅 픽셀(GTM/Meta) 연동, 후원/커머스 수수료 모델(Pro 플랜)을 로드맵에 따라 도입합니다.

---

## 2. 타깃 사용자 정의 (Target Audience & Segments)

### 2.1 서비스 오너 페르소나 (Primary Persona — 실사용자)

> 마이링크의 첫 번째 사용자는 서비스를 직접 개발한 오너입니다. 아래 프로필은 가상 인물이 아닌, **실제 개발자 김태엽의 프로필**을 기준으로 작성됩니다.

| 구분 | 내용 |
| :--- | :--- |
| **이름** | 김태엽 (TAE-YEOP KIM) |
| **현재 상태** | 웹 프론트엔드 / 풀스택 개발자 |
| **기술 스택** | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4 |
| **바이오** | Next.js & React 기반 웹 개발자 |
| **GitHub** | `github.com/taeyeobgim` |
| **MyLink 소스** | `github.com/taeyeobgim/mylink` |
| **Tech Blog** | `velog.io/@taeyeob` |
| **이메일** | `taeyeob.dev@gmail.com` |
| **핵심 니즈** | 복수 채널(GitHub, 블로그, 메일)을 단일 URL로 통합하여 소셜 바이오에 노출 |
| **Pain Points** | SNS 프로필 1링크 제한, 각 플랫폼마다 별도 URL 관리 비용 |
| **핵심 가치** | 개발자 정체성과 주요 채널을 한 화면에 담은 개인 브랜딩 |

### 2.2 확장 타깃 세그먼트

| 유저 세그먼트 | 핵심 정의 및 특성 | 주요 요구사항 |
| :--- | :--- | :--- |
| **디지털 크리에이터** | 유튜브, 인스타그램, 틱톡 등 복수 소셜 채널을 동시에 운영하는 1인 콘텐츠 창작자 | 최신 영상 자동 노출, 음원 재생기 연동, 소셜 채널 모아보기 |
| **비즈니스 & 셀러** | 스마트스토어, 공동구매, 프리랜서 서비스 등 외부 링크 전환이 필수적인 사업자 | 링크별 클릭률(CTR) 추적, 유입 채널별 방문자 통계, 강조 링크 온/오프 |
| **일반 프로필 사용자** | 포트폴리오, 이력서, 연락처 등 개인 프로필을 간결하게 공유하고자 하는 사용자 | 쉬운 설정, 모바일 최적화, 군더더기 없는 미니멀 테마 |

---

## 3. 핵심 성공 지표 (Key Performance Indicators)

```mermaid
flowchart LR
    A["크리에이터 가입"] --> B["프로필 발행 (링크 등록 완료)"]
    B --> C["SNS 바이오 등록 & 트래픽 유입"]
    C --> D["링크 클릭 전환 (CTR 25%+)"]
    D --> E["하단 뱃지를 통한 바이럴 가입"]
```

1. **North Star Metric**: **주간 활성 프로필 뷰 (WAU Profile Views)**
2. **프로필 발행률**: 가입 후 첫 프로필 및 링크 활성화 완료율 70% 이상
3. **바이럴 루프 전환율**: 공개 프로필 하단 서비스 뱃지를 통한 신규 크리에이터 유입 전환율 3% 이상
4. **평균 클릭 전환율 (CTR)**: 방문자 세션 대비 유효 링크 클릭률 25% 이상 유지

---

## 4. 디자인 시스템 명세 (Vibrant Design System Specification)

클래스101의 **VDS(Vibrant Design System)** 토큰 및 가이드를 기준으로 프론트엔드 UI를 구성합니다.

### 4.1 색상 토큰 체계 (Color Tokens)

#### 1) 브랜드 및 상태 (Brand & Status)
- **Primary (히어로 컬러)**: `oklch(0.685 0.211 41)` (`#ff5d00`) — 라이트/다크 동일
- **OnPrimary**: `oklch(1 0 0)` (`#ffffff`)
- **PrimaryContainer**: 라이트 `oklch(0.974 0.009 52)` (`#fcf5f1`) | 다크 `oklch(0.187 0.025 55)` (`#1c1008`)
- **Informative**: `oklch(0.583 0.219 265)` (`#376dfa`) | Container: 라이트 `#f3f3fc`, 다크 `#0e142a`
- **Error**: `oklch(0.581 0.230 23)` (`#e30f32`) | Container: 라이트 `#fcf1f0`, 다크 `#200d08`
- **Success**: `oklch(0.543 0.144 151)` (`#078641`) | Container: 라이트 `#dbfce1`, 다크 `#071309`
- **Warning**: `oklch(0.789 0.168 71)` (`#fca50e`) | Container: 라이트 `#fcf2e7`, 다크 `#1a1308`

#### 2) 표면 및 텍스트 위계 (Surfaces & Typography Tokens)
- **Background**: 라이트 `oklch(1 0 0)` (`#ffffff`) | 다크 `oklch(0.154 0 0)` (`#0c0c0c`)
- **Surface 1 (워시)**: 라이트 `oklch(0 0 0 / 3%)` | 다크 `oklch(1 0 0 / 5%)`
- **Surface 2 (카드/패널)**: 라이트 `oklch(1 0 0)` | 다크 `oklch(0.205 0 0)` (`#171717`)
- **InverseSurface**: 라이트 `oklch(0.244 0 0)` (`#202020`) | 다크 `oklch(0.964 0 0)` (`#f3f3f3`)
- **Outline 1 (기본 헤어라인)**: 라이트 `oklch(0 0 0 / 5%)` | 다크 `oklch(1 0 0 / 8%)`
- **Outline 2 (강조 헤어라인)**: 라이트 `oklch(0 0 0 / 10%)` | 다크 `oklch(1 0 0 / 15%)`
- **Text Hierarchy (onView 체계)**:
  - `onView1` (1차 본문/제목): 라이트 `oklch(0.154 0 0)` (`#0c0c0c`) | 다크 `oklch(0.964 0 0)` (`#f3f3f3`)
  - `onView2` (2차 보조텍스트): 라이트 `oklch(0.337 0 0 / 80%)` | 다크 `oklch(0.964 0 0 / 65%)`
  - `onView3` (3차/비활성 텍스트): 라이트 `oklch(0.667 0 0)` (`#949494`) | 다크 `oklch(0.559 0 0)` (`#747474`)
  - `onViewPrimary` (텍스트용 오렌지): 라이트 `oklch(0.685 0.211 41)` | 다크 `oklch(0.716 0.186 43)`

### 4.2 타이포그래피 (Typography)
- **기본 폰트**: `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif`
- **웨이트 규칙 (4단 고정)**: `regular 400`, `medium 500`, `bold 700`, `extraBold 800` (*semiBold 600 사용 금지*)
- **스케일 체계**:
  - `body` 계열 (배율 1.25~1.38): 버튼, 태그, UI 레이블 (`body1` 16px, `body2` 14px, `body3` 13px, `body4` 12px)
  - `paragraph` 계열 (배율 1.4): 프로필 소개글, 문단 설명 (`paragraph1` 20px, `paragraph2` 18px, `paragraph3` 15px, `paragraph4` 14px)

### 4.3 둥글기 (Border Radius)
- `rounded.none`: `0px`
- `rounded.sm`: `4px`
- `rounded.md`: `8px` (버튼, 인풋, 패널 코너 표준)
- `rounded.lg`: `12px`
- `rounded.full`: `10000px` (필터 칩, 아바타, 토스트)

### 4.4 컴포넌트 아키텍처 규격

| 컴포넌트명 | 시각 언어 및 토큰 명세 | 시스템 적용처 |
| :--- | :--- | :--- |
| **ContainedButton (Primary)** | `{colors.primary}` 오렌지 배경 + `{colors.onPrimary}` 텍스트, `rounded.md(8px)` | 메인 저장, 강조 링크 버튼, CTA |
| **ContainedButton (Secondary)** | `{colors.inverseSurface}` 배경 + `{colors.onInverseSurface}` 텍스트 | 보조 액션, 모달 확인, 블록 추가 |
| **ContainedButton (Tertiary)** | `{colors.surface1}` 저채도 워시 배경 + `{colors.onView1}` 텍스트 | 취소, 서브 토글, 필터 |
| **OutlinedButton** | `{colors.outline2}` 헤어라인 보더 + 투명 배경 | 링크 복사, 공유 버튼 |
| **GhostButton** | 배경 없는 텍스트 버튼 + 인라인 화살표 아이콘 | 상세 보기, 이동 링크 |
| **FilterChip** | `{rounded.full}` Pill 형태, 선택 시 강조 스타일 | 블록 카테고리 필터링 |
| **TextField** | 포커스 및 입력 시 상단으로 이동하는 **다이내믹 플로팅 라벨**, clearable 지원 | 링크 제목/URL 입력, 바이오 편집 |
| **Callout** | 상태별 5종(default, informative, error, warning, success) 컨테이너 박스 | 안내 메시지, 유효성 검증 알림 |
| **ModalBottomSheet** | 뷰포트 기준 반응형(모바일: 하단 바텀시트, 데스크톱: 센터 모달) | 링크 편집 패널, 테마 설정창 |
| **Toast** | Pill 캡슐 플로팅 알림창 + 상태 아이콘 + 확인 텍스트 | 복사 완료, 저장 상태 피드백 |

---

## 5. 기능 요구사항 명세 (Functional Requirements - MVP)

### 5.1 계정 및 식별 체계
- **소셜 인증**: 카카오 간편로그인, 구글 OAuth, 이메일 인증.
- **고유 핸들(Handle) 체계**:
  - 영문 소문자, 숫자, 특수기호(`_`, `.`) 조합 3~20자.
  - 중복 식별자 방지 및 실시간 유효성 검사.
  - 프로필 접근 URL 표준: `/{handle}` 또는 `/@{handle}`.

### 5.2 프로필 관리
- **아바타 이미지**: 1:1 비율 이미지 업로드, WebP 자동 변환, 원형(`rounded.full`) 마스킹.
- **프로필 메타정보**: 프로필 타이틀(최대 30자), 소개글(최대 120자, `onView2` 스타일).
- **선택형 프로필 꾸미기 요소**: 사용자 선택에 따라 **D-Day 뱃지**(라벨·목표 날짜), **반응형 지수 카드**(항목명·수치 `%`), **공감 버튼**(커스텀 문구·누적 카운트) 온/오프 설정.
- **소셜 아이콘 바**: 주요 소셜 플랫폼(Instagram, YouTube, TikTok, X, Threads, Blog, Email 등) URL 매핑 및 상/하단 고정 지원.

### 5.3 콘텐츠 블록 빌더
- **기본 링크 블록**:
  - 링크 제목, 목적지 URL, 아이콘/썸네일 설정.
  - 블록 활성화/비활성화 토글(삭제 없이 숨김 가능).
  - 드래그 앤 드롭을 통한 정렬 순서(`position`) 변경.
- **유튜브 미디어 블록**:
  - YouTube 동영상 URL 파싱 및 인라인 임베드 재생기 지원.
- **음원 미디어 블록**:
  - 주요 음원 플랫폼(Spotify 등) 위젯 임베드 지원.

### 5.4 실시간 프리뷰 및 에디터
- 관리자 화면에서 편집 중인 프로필의 변경 사항이 실시간으로 동기화되는 스마트폰 프레임 뷰어 제공.
- 데스크톱/모바일 뷰포트 전환 지원.

### 5.5 애널리틱스 마이페이지
- **트래픽 요약**: 총 페이지 뷰(PV), 고유 방문자 수(UV), 총 클릭 수, 평균 클릭률(CTR).
- **유입 분석**: 인앱 브라우저(인스타그램, 틱톡), 외부 레퍼러(유튜브, 검색, 직접 방문) 자동 분류.
- **링크별 성과**: 등록된 각 링크 블록의 개별 클릭 수 및 전환 기여도 집계.
- **기간 조회**: 오늘, 최근 7일, 최근 30일 필터링.

---

## 6. 시스템 아키텍처 및 데이터 모델 (Technical Architecture)

### 6.1 기술 스택
- **프론트엔드**: Next.js 16 (App Router), React 19, TypeScript
- **스타일링**: Tailwind CSS v4, OKLCH CSS Variables
- **UI 베이스**: shadcn/ui + Base UI (`@base-ui/react`), Lucide Icons
- **인터랙션/차트**: `@dnd-kit/core` (드래그 앤 드롭), Recharts (통계 시각화)
- **백엔드/인프라**: Supabase (PostgreSQL, Row Level Security, Storage, Auth), Vercel

### 6.2 데이터 스키마 모델 (ERD)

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
        string handle UK "고유 핸들"
        string title "프로필 타이틀"
        string bio "소개글"
        string avatar_url "아바타 이미지 URL"
        jsonb social_links "소셜 링크 객체"
        uuid theme_id FK
        boolean is_published
        timestamp updated_at
    }

    LINKS {
        uuid id PK
        uuid profile_id FK
        string type "link | youtube | audio"
        string title "링크 제목"
        string url "목적지 URL"
        string thumbnail_url
        integer position "정렬 순서"
        boolean is_active "활성화 여부"
        jsonb metadata "임베드 부가 정보"
    }

    THEMES {
        uuid id PK
        string name "테마명"
        string bg_type "color | gradient"
        string bg_value "배경 설정값"
        string text_color "텍스트 색상 토큰"
        string button_style "rounded | sharp | outline"
        string button_bg "버튼 배경 토큰"
        string button_text "버튼 텍스트 토큰"
        boolean is_preset
    }

    PAGE_VIEWS {
        bigint id PK
        uuid profile_id FK
        string referrer "유입 도메인"
        string device "mobile | desktop"
        string ip_hash "익명화 세션 식별자"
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

---

## 7. 릴리즈 로드맵 (Release Roadmap)

| 단계 | 목표 일정 | 핵심 마일스톤 및 기능 범위 |
| :---: | :---: | :--- |
| **Phase 1 (MVP)** | M1 ~ M2 | - VDS 기반 디자인 시스템 토큰 및 공통 컴포넌트 구축<br>- 프로필 계정 및 고유 핸들 발급 시스템<br>- 링크, 유튜브, 음원 블록 빌더 및 드래그 앤 드롭 정렬<br>- 실시간 모바일 프리뷰 에디터 및 공개 뷰어<br>- 실시간 방문자/클릭수 애널리틱스 마이페이지 |
| **Phase 2 (성장기)** | M3 ~ M4 | - 이메일/팬 연락처 수집 블록<br>- VDS 기반 테마 프리셋 라이브러리 확장<br>- 외부 마케팅 픽셀 연동 |
| **Phase 3 (수익화)** | M5 ~ M6 | - 커스텀 도메인 연동 및 브랜드 워터마크 제거(Pro 플랜)<br>- 크리에이터 후원 및 디지털 콘텐츠 결제 수수료 모델 도입 |
