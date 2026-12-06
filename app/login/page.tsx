import type { Metadata } from 'next';
import LoginClient from '../../components/LoginClient';
import { buildPageMetadata, SITE_NAME } from '../../lib/seo';

const LOGIN_TITLE = '로그인';
const LOGIN_DESCRIPTION =
  'Google 계정으로 마이링크(MyLink)에 로그인해 나만의 링크 허브를 만들고 클릭 통계를 관리하세요.';

export const metadata: Metadata = buildPageMetadata({
  title: LOGIN_TITLE,
  description: LOGIN_DESCRIPTION,
  canonicalPath: '/login',
  openGraphTitle: `${LOGIN_TITLE} | ${SITE_NAME}`,
  openGraphDescription: LOGIN_DESCRIPTION,
  includeDefaultOgImage: true,
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
});

export default function LoginGuidePage() {
  return <LoginClient />;
}
