import { SITE_URL } from '@/lib/config';

/**
 * RFC 9116 security.txt. Expires is rolled forward to one year from the request so the file never
 * goes stale; the policy itself lives in SECURITY.md.
 */
export function GET() {
	const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
	const body = [
		'Contact: https://github.com/nirholas/promptpad/security/advisories/new',
		`Expires: ${expires}`,
		'Preferred-Languages: en',
		`Canonical: ${SITE_URL}/.well-known/security.txt`,
		'Policy: https://github.com/nirholas/promptpad/blob/main/SECURITY.md',
		'',
	].join('\n');
	return new Response(body, {
		headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' },
	});
}
