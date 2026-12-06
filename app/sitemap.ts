import type { MetadataRoute } from 'next';
import { resolveSiteUrlString } from '../lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveSiteUrlString();

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ];
}
