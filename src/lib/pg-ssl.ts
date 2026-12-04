/**
 * TLS options for a Postgres connection string.
 *
 * The server certificate is verified by default. Managed Postgres (Neon, Supabase, RDS, Cloud SQL
 * with a public CA) presents a certificate Node's bundled CA store already trusts, so verification
 * costs nothing and stops a network attacker from impersonating the database and reading every
 * query. A private CA is supplied as PEM in DATABASE_CA_CERT. Skipping verification is possible
 * only by writing `sslmode=no-verify` into the URL, so it is a visible, deliberate choice.
 */
export type PgSsl = undefined | { rejectUnauthorized: boolean; ca?: string };

export function pgSslOptions(connectionString: string, env: Record<string, string | undefined> = process.env): PgSsl {
	if (/sslmode=disable|(@|\/\/)(localhost|127\.0\.0\.1|\[::1\])[:/]|host=\//.test(connectionString)) return undefined;
	if (/sslmode=no-verify/.test(connectionString)) return { rejectUnauthorized: false };
	const ca = env.DATABASE_CA_CERT?.trim();
	return ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: true };
}
