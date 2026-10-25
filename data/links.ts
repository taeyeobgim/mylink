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
  clicks?: number;
}

export const DUMMY_LINKS: LinkItem[] = [
  {
    id: 1,
    title: "Google",
    description: "전 세계 정보 검색 및 구글 서비스 바로가기",
    url: "https://www.google.com",
    category: "검색",
    tags: ["검색엔진", "포털", "IT"],
    favicon: "https://www.google.com/favicon.ico",
    isFavorite: true,
    createdAt: "2026-01-15T09:30:00Z",
    clicks: 1240
  },
  {
    id: 2,
    title: "GitHub (김태엽)",
    description: "김태엽의 깃허브 코드 저장소 및 오픈소스 프로젝트",
    url: "https://github.com/taeyeobgim",
    category: "개발",
    tags: ["Git", "코드", "오픈소스", "포트폴리오"],
    favicon: "https://github.githubassets.com/favicons/favicon.ico",
    isFavorite: true,
    createdAt: "2026-02-01T14:20:00Z",
    clicks: 1980
  },
  {
    id: 3,
    title: "MDN Web Docs",
    description: "웹 표준 및 HTML, CSS, JavaScript 공식 문서",
    url: "https://developer.mozilla.org",
    category: "개발",
    tags: ["문서", "웹개발", "레퍼런스"],
    favicon: "https://developer.mozilla.org/favicon.ico",
    isFavorite: false,
    createdAt: "2026-02-10T11:00:00Z",
    clicks: 650
  },
  {
    id: 4,
    title: "Notion",
    description: "올인원 워크스페이스 및 메모·협업 도구",
    url: "https://www.notion.so",
    category: "생산성",
    tags: ["메모", "노트", "협업"],
    favicon: "https://www.notion.so/images/favicon.ico",
    isFavorite: true,
    createdAt: "2026-02-18T16:45:00Z",
    clicks: 820
  },
  {
    id: 5,
    title: "Figma",
    description: "웹 기반 인터페이스 디자인 및 프로토타이핑 툴",
    url: "https://www.figma.com",
    category: "디자인",
    tags: ["UI/UX", "디자인", "프로토타입"],
    favicon: "https://static.figma.com/app/icon/1/favicon.ico",
    isFavorite: false,
    createdAt: "2026-03-05T08:10:00Z",
    clicks: 530
  },
  {
    id: 6,
    title: "YouTube",
    description: "동영상 시청 및 공유 플랫폼",
    url: "https://www.youtube.com",
    category: "미디어",
    tags: ["동영상", "엔터테인먼트", "음악"],
    favicon: "https://www.youtube.com/favicon.ico",
    isFavorite: false,
    createdAt: "2026-03-12T20:15:00Z",
    clicks: 1450
  }
];

export const PROFILE_INFO = {
  handle: "@taeyeobgim",
  name: "김태엽 (Taeyeob Gim)",
  title: "대한민국 육군 상병 / 개발자",
  slogan: "전역시켜줘!",
  bio: "대한민국 육군 상병 복무 중 🪖 | 2027년 2월 10일 전역 예정 ⏳ | Next.js & React 기반 웹 개발자",
  targetDate: "2027-02-10T00:00:00",
  socials: {
    github: "https://github.com/taeyeobgim",
    email: "taeyeobgim@gmail.com",
    instagram: "https://instagram.com/taeyeobgim"
  }
};
