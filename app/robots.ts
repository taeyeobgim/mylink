import type { MetadataRoute } from 'next';
import { resolveSiteUrlString } from '../lib/seo';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = resolveSiteUrlString();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
