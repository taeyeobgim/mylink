import { cache } from 'react';
import type { Metadata } from 'next';
import { findUserProfileByDisplayName, type UserProfile } from './profile';

export const SITE_NAME = '마이링크 (MyLink)';
export const SITE_SHORT_NAME = 'MyLink';
export const DEFAULT_TITLE =
  '마이링크 (MyLink) | 단 하나의 링크로 모든 채널을 연결하세요';
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;
export const DEFAULT_DESCRIPTION =
  '단 하나의 링크로 크리에이터의 모든 채널과 콘텐츠를 연결하고, 실시간 클릭 통계까지 한눈에 확인하는 한국형 링크인바이오 서비스.';

export const DEFAULT_KEYWORDS = [
  '마이링크',
  'MyLink',
  '링크인바이오',
  'Link in Bio',
  '프로필 링크',
  '링크 허브',
  '멀티링크',
  '크리에이터 링크',
  '포트폴리오 링크',
  '클릭 통계',
];

export function resolveSiteUrlString(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : 'http://localhost:3000');
  try {
    return new URL(raw).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export function resolveMetadataBase(): URL {
  return new URL(resolveSiteUrlString());
}

export const DEFAULT_ROBOTS: NonNullable<Metadata['robots']> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

export const NOINDEX_ROBOTS: NonNullable<Metadata['robots']> = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

export interface PageMetadataOptions {
  title: NonNullable<Metadata['title']>;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  openGraphType?: 'website' | 'profile';
  openGraphTitle?: string;
  openGraphDescription?: string;
  username?: string;
  includeDefaultOgImage?: boolean;
  robots?: Metadata['robots'];
}

/**
 * Next.js Metadata 병합 시 openGraph / twitter 필드가 얕게(shallow) 덮어쓰이는 동작을 보완해
 * 모든 페이지가 일관된 OG/Twitter/Canonical/Robots 메타데이터를 유지하도록 생성합니다.
 */
export function buildPageMetadata({
  title,
  description,
  canonicalPath,
  keywords,
  openGraphType = 'website',
  openGraphTitle,
  openGraphDescription,
  username,
  includeDefaultOgImage = false,
  robots = DEFAULT_ROBOTS,
}: PageMetadataOptions): Metadata {
  const resolvedOgTitle =
    openGraphTitle ??
    (typeof title === 'string'
      ? title
      : typeof title === 'object' && title !== null && 'absolute' in title
        ? title.absolute
        : DEFAULT_TITLE);
  const resolvedOgDescription = openGraphDescription ?? description;
  const defaultImages = includeDefaultOgImage
    ? [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: DEFAULT_TITLE,
        },
      ]
    : undefined;

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    ...(canonicalPath
      ? {
          alternates: {
            canonical: canonicalPath,
          },
        }
      : {}),
    robots,
    openGraph: {
      type: openGraphType,
      locale: 'ko_KR',
      siteName: SITE_NAME,
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      ...(canonicalPath ? { url: canonicalPath } : {}),
      ...(openGraphType === 'profile' && username ? { username } : {}),
      ...(defaultImages ? { images: defaultImages } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      ...(defaultImages ? { images: defaultImages } : {}),
    },
  };
}

export type PublicProfileLookupResult =
  | { status: 'found'; profile: UserProfile }
  | { status: 'not_found' }
  | { status: 'error' };

/**
 * 동일 요청 내 generateMetadata와 페이지/컴포넌트 간 중복 조회를 방지하기 위한 캐시된 공개 프로필 조회.
 * 네트워크 지연이나 오프라인 빌드 시 SSR이 멈추지 않도록 타임아웃을 적용합니다.
 */
export const getCachedPublicProfile = cache(
  async (displayName: string): Promise<PublicProfileLookupResult> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const lookupPromise = findUserProfileByDisplayName(displayName).then(
        (profile): PublicProfileLookupResult =>
          profile ? { status: 'found', profile } : { status: 'not_found' }
      );
      const timeoutPromise = new Promise<PublicProfileLookupResult>((resolve) => {
        timer = setTimeout(() => resolve({ status: 'error' }), 2500);
      });
      return await Promise.race([lookupPromise, timeoutPromise]);
    } catch {
      return { status: 'error' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
);
