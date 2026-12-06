import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PublicProfileClient from '../../components/PublicProfileClient';
import {
  buildPageMetadata,
  getCachedPublicProfile,
  NOINDEX_ROBOTS,
  SITE_NAME,
} from '../../lib/seo';

type UserProfilePageProps = {
  params: Promise<{ displayName: string }>;
};

function decodeDisplayNameParam(rawDisplayName: string): string | null {
  try {
    const decoded = decodeURIComponent(rawDisplayName).trim();
    if (!decoded || /[\/\\]/.test(decoded)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: UserProfilePageProps): Promise<Metadata> {
  const { displayName } = await params;
  const decodedDisplayName = decodeDisplayNameParam(displayName);

  if (!decodedDisplayName) {
    const notFoundTitle = '프로필을 찾을 수 없습니다';
    return buildPageMetadata({
      title: notFoundTitle,
      description: '요청하신 마이링크 프로필을 찾을 수 없습니다.',
      openGraphTitle: `${notFoundTitle} | ${SITE_NAME}`,
      robots: NOINDEX_ROBOTS,
    });
  }

  const lookup = await getCachedPublicProfile(decodedDisplayName);

  if (lookup.status === 'not_found') {
    const notFoundTitle = '존재하지 않는 프로필';
    return buildPageMetadata({
      title: notFoundTitle,
      description:
        '요청하신 Display Name의 사용자가 존재하지 않거나 주소가 변경되었습니다.',
      openGraphTitle: `${notFoundTitle} | ${SITE_NAME}`,
      robots: NOINDEX_ROBOTS,
    });
  }

  const profile = lookup.status === 'found' ? lookup.profile : null;
  const resolvedName = profile?.displayName?.trim() || decodedDisplayName;
  const profileJobTitle = profile?.title?.trim() || '';
  const pageTitle = profileJobTitle
    ? `${resolvedName} (${profileJobTitle})`
    : `${resolvedName} - 링크 허브`;
  const description =
    profile?.bio?.trim() ||
    `${resolvedName}님의 모든 채널과 주요 링크를 마이링크(MyLink) 한 화면에서 만나보세요.`;
  const canonicalPath = `/${encodeURIComponent(resolvedName)}`;

  return buildPageMetadata({
    title: pageTitle,
    description,
    canonicalPath,
    openGraphType: 'profile',
    username: resolvedName,
    openGraphTitle: `${pageTitle} | ${SITE_NAME}`,
    openGraphDescription: description,
    keywords: [
      resolvedName,
      '마이링크',
      'MyLink',
      '링크 허브',
      '링크인바이오',
      '프로필',
      ...(profileJobTitle ? [profileJobTitle] : []),
    ],
  });
}

export default async function UserProfilePage({
  params,
}: UserProfilePageProps) {
  const { displayName } = await params;
  const decodedDisplayName = decodeDisplayNameParam(displayName);

  if (!decodedDisplayName) {
    notFound();
  }

  return <PublicProfileClient displayName={decodedDisplayName} />;
}
