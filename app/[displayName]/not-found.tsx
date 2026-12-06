import type { Metadata } from 'next';
import NotFoundView from '../../components/NotFoundView';
import { buildPageMetadata, NOINDEX_ROBOTS, SITE_NAME } from '../../lib/seo';

const PROFILE_NOT_FOUND_TITLE = '프로필을 찾을 수 없습니다 (404)';
const PROFILE_NOT_FOUND_DESCRIPTION =
  '요청하신 Display Name의 사용자가 존재하지 않거나 주소가 변경되었습니다.';

export const metadata: Metadata = buildPageMetadata({
  title: PROFILE_NOT_FOUND_TITLE,
  description: PROFILE_NOT_FOUND_DESCRIPTION,
  openGraphTitle: `${PROFILE_NOT_FOUND_TITLE} | ${SITE_NAME}`,
  openGraphDescription: PROFILE_NOT_FOUND_DESCRIPTION,
  robots: NOINDEX_ROBOTS,
});

export default function UserProfileNotFoundPage() {
  return <NotFoundView />;
}
