import type { Metadata } from 'next';
import NotFoundView from '../components/NotFoundView';
import { buildPageMetadata, NOINDEX_ROBOTS, SITE_NAME } from '../lib/seo';

const NOT_FOUND_TITLE = '페이지를 찾을 수 없습니다 (404)';
const NOT_FOUND_DESCRIPTION =
  '요청하신 페이지가 존재하지 않거나 주소가 변경되었습니다. 마이링크(MyLink) 홈으로 이동해 주세요.';

export const metadata: Metadata = buildPageMetadata({
  title: NOT_FOUND_TITLE,
  description: NOT_FOUND_DESCRIPTION,
  openGraphTitle: `${NOT_FOUND_TITLE} | ${SITE_NAME}`,
  openGraphDescription: NOT_FOUND_DESCRIPTION,
  robots: NOINDEX_ROBOTS,
});

export default function GlobalNotFoundPage() {
  return <NotFoundView />;
}
