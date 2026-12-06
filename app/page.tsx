import type { Metadata } from 'next';
import HomeClient from '../components/HomeClient';
import {
  buildPageMetadata,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_TITLE,
} from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: { absolute: DEFAULT_TITLE },
  description: DEFAULT_DESCRIPTION,
  canonicalPath: '/',
  keywords: DEFAULT_KEYWORDS,
  openGraphTitle: DEFAULT_TITLE,
  openGraphDescription: DEFAULT_DESCRIPTION,
});

export default function MyLinkPage() {
  return <HomeClient />;
}
