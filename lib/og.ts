import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { LinkItem } from '../data/links';
import { getUserLinks } from './links';
import {
  findUserProfileByDisplayName,
  formatDDayBadgeText,
  type UserProfile,
} from './profile';

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_IMAGE_CONTENT_TYPE = 'image/png';

/**
 * VDS (Vibrant Design System) Dark-First Hex/RGBA Palette
 * Satori(ImageResponse)는 oklch() 색상을 파싱하지 못하므로 대응되는 Hex/RGBA 값을 사용합니다.
 */
export const VDS_OG_COLORS = {
  bg: '#0c0c0c',
  bgElevated: '#121212',
  surface1: 'rgba(255, 255, 255, 0.05)',
  surface2: '#171717',
  surface3: '#1e1e1e',
  primary: '#ff5d00',
  primaryBright: '#ff782c',
  primaryContainer: '#1c1008',
  primaryBorder: 'rgba(255, 93, 0, 0.36)',
  outline1: 'rgba(255, 255, 255, 0.08)',
  outline2: 'rgba(255, 255, 255, 0.15)',
  onView1: '#f3f3f3',
  onView2: 'rgba(243, 243, 243, 0.68)',
  onView3: '#747474',
  onPrimary: '#ffffff',
  success: '#22c55e',
  warning: '#fca50e',
} as const;

export interface OgFontDescriptor {
  name: string;
  data: ArrayBuffer;
  style: 'normal';
  weight: 400 | 500 | 700 | 800;
}

let cachedFontsPromise: Promise<OgFontDescriptor[]> | null = null;

function toArrayBuffer(buf: Buffer): ArrayBuffer {
  const copy = new Uint8Array(buf.byteLength);
  copy.set(buf);
  return copy.buffer;
}

/**
 * VDS 표준 4단 웨이트(400, 500, 700, 800) Pretendard OTF 폰트를 로드합니다.
 */
export function getOgFonts(): Promise<OgFontDescriptor[]> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = (async () => {
      const fontsDir = join(process.cwd(), 'assets', 'fonts');
      const [regular, medium, bold, extraBold] = await Promise.all([
        readFile(join(fontsDir, 'Pretendard-Regular.otf')),
        readFile(join(fontsDir, 'Pretendard-Medium.otf')),
        readFile(join(fontsDir, 'Pretendard-Bold.otf')),
        readFile(join(fontsDir, 'Pretendard-ExtraBold.otf')),
      ]);

      return [
        {
          name: 'Pretendard',
          data: toArrayBuffer(regular),
          style: 'normal' as const,
          weight: 400 as const,
        },
        {
          name: 'Pretendard',
          data: toArrayBuffer(medium),
          style: 'normal' as const,
          weight: 500 as const,
        },
        {
          name: 'Pretendard',
          data: toArrayBuffer(bold),
          style: 'normal' as const,
          weight: 700 as const,
        },
        {
          name: 'Pretendard',
          data: toArrayBuffer(extraBold),
          style: 'normal' as const,
          weight: 800 as const,
        },
      ];
    })();
  }
  return cachedFontsPromise;
}

export function truncateText(raw: string, maxChars: number): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (trimmed.length <= maxChars) return trimmed;
  return `${trimmed.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

export function extractHostname(rawUrl?: string): string {
  if (!rawUrl) return '';
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return rawUrl.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0] || '';
  }
}

const SUPPORTED_OG_IMAGE_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
]);

/**
 * 외부 프로필 이미지를 Satori에서 안전하게 렌더링할 수 있는 Base64 Data URL로 변환합니다.
 * 미지원 포맷(webp/avif 등)이나 타임아웃 시 null을 반환해 이니셜 아바타로 폴백합니다.
 */
async function fetchAvatarAsDataUrl(url?: string): Promise<string | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(2200),
      headers: { Accept: 'image/png,image/jpeg,image/gif' },
    });
    if (!res.ok) return null;

    const rawContentType = res.headers.get('content-type') || '';
    const mime = rawContentType.split(';')[0].trim().toLowerCase();
    if (!SUPPORTED_OG_IMAGE_MIME.has(mime)) return null;

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > 2 * 1024 * 1024) {
      return null;
    }

    const base64 = Buffer.from(arrayBuf).toString('base64');
    return `data:${mime === 'image/jpg' ? 'image/jpeg' : mime};base64,${base64}`;
  } catch {
    return null;
  }
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  fallback: T
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), timeoutMs);
      }),
    ]);
  } catch {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export interface DynamicProfileOgData {
  displayName: string;
  profile: UserProfile | null;
  topLinks: LinkItem[];
  totalLinksCount: number;
  totalClicks: number;
  avatarDataUrl: string | null;
  dDayText: string;
}

/**
 * 동적 경로(/[displayName])의 오픈 그래프 이미지 생성에 필요한 프로필/링크 데이터를 안전하게 조회합니다.
 */
export async function getDynamicProfileOgData(
  rawDisplayName: string
): Promise<DynamicProfileOgData> {
  let decodedName = rawDisplayName;
  try {
    decodedName = decodeURIComponent(rawDisplayName).trim();
  } catch {
    decodedName = rawDisplayName.trim();
  }

  if (!decodedName || /[\/\\]/.test(decodedName)) {
    return {
      displayName: 'MyLink',
      profile: null,
      topLinks: [],
      totalLinksCount: 0,
      totalClicks: 0,
      avatarDataUrl: null,
      dDayText: '',
    };
  }

  const profile = await withTimeout(
    findUserProfileByDisplayName(decodedName),
    3000,
    null
  );

  if (!profile) {
    return {
      displayName: decodedName,
      profile: null,
      topLinks: [],
      totalLinksCount: 0,
      totalClicks: 0,
      avatarDataUrl: null,
      dDayText: '',
    };
  }

  const [links, avatarDataUrl] = await Promise.all([
    withTimeout(getUserLinks(profile.uid), 2500, [] as LinkItem[]),
    fetchAvatarAsDataUrl(profile.photoURL),
  ]);

  const totalClicks = links.reduce((sum, item) => sum + (item.clicks ?? 0), 0);

  // 즐겨찾기 우선 + 클릭수 내림차순으로 대표 링크 3개 선정
  const sortedLinks = [...links].sort((a, b) => {
    if (Boolean(a.isFavorite) !== Boolean(b.isFavorite)) {
      return a.isFavorite ? -1 : 1;
    }
    return (b.clicks ?? 0) - (a.clicks ?? 0);
  });

  const dDayText =
    profile.showDDayBadge && profile.dDayLabel && profile.dDayDate
      ? formatDDayBadgeText(profile.dDayDate)
      : '';

  return {
    displayName: profile.displayName || decodedName,
    profile,
    topLinks: sortedLinks.slice(0, 3),
    totalLinksCount: links.length,
    totalClicks,
    avatarDataUrl,
    dDayText,
  };
}
