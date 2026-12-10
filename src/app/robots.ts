import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/config';

/** Search and AI crawlers are welcome everywhere except the JSON API and the per-draft metadata routes. */
export default function robots(): MetadataRoute.Robots {
	return {
		rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/m/'] }],
		sitemap: `${SITE_URL}/sitemap.xml`,
		host: SITE_URL,
	};
}
