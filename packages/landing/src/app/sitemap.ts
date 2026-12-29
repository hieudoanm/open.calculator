import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const SITE_URL = 'https://hieudoanm.github.io/open.calculator/';

const sitemap = (): MetadataRoute.Sitemap => [
  { url: SITE_URL, changeFrequency: 'monthly', priority: 1 },
];

export default sitemap;
