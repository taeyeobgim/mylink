import type { Metadata } from 'next';
import StatsClient from '../../components/StatsClient';
import { buildPageMetadata, NOINDEX_ROBOTS, SITE_NAME } from '../../lib/seo';

const STATS_TITLE = '통계 & 애널리틱스';
const STATS_DESCRIPTION =
  '마이링크(MyLink)에 등록된 모든 링크의 누적 클릭 수, 평균 클릭, 카테고리별 성과를 한눈에 분석하세요.';

export const metadata: Metadata = buildPageMetadata({
  title: STATS_TITLE,
  description: STATS_DESCRIPTION,
  canonicalPath: '/stats',
  openGraphTitle: `${STATS_TITLE} | ${SITE_NAME}`,
  openGraphDescription: STATS_DESCRIPTION,
  includeDefaultOgImage: true,
  robots: NOINDEX_ROBOTS,
});

export default function StatsPage() {
  return <StatsClient />;
}
