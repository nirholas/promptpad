import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/config';

/** The static public pages. Token pages are listed by the registry page and the /api/launches feed. */
export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
		{ url: `${SITE_URL}/launch`, changeFrequency: 'monthly', priority: 0.9 },
		{ url: `${SITE_URL}/registry`, changeFrequency: 'hourly', priority: 0.8 },
		{ url: `${SITE_URL}/guide`, changeFrequency: 'monthly', priority: 0.8 },
	];
}
