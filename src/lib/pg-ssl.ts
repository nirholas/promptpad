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

/**
 * Pool options for a connection string: the URL without `sslmode`, plus the TLS policy above. pg lets
 * `sslmode` in the URL replace the `ssl` option, which silently drops DATABASE_CA_CERT today and will
 * stop verifying once pg gives `require` its libpq meaning, so the URL must not carry it.
 */
export function pgConnectionConfig(
	connectionString: string,
	env: Record<string, string | undefined> = process.env,
): { connectionString: string; ssl: PgSsl } {
	return {
		connectionString: connectionString.replace(/([?&])sslmode=[^&#]*&?/g, '$1').replace(/[?&]$/, ''),
		ssl: pgSslOptions(connectionString, env),
	};
}

/** Logs once per connection setup when the URL opted out of certificate verification. */
export function warnIfUnverified(ssl: PgSsl, warn: (message: string) => void = console.warn): void {
	if (ssl && !ssl.rejectUnauthorized) {
		warn('[db] sslmode=no-verify: the Postgres server certificate is NOT being verified. Set DATABASE_CA_CERT or remove no-verify outside local testing.');
	}
}
