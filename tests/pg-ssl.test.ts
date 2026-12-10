import { describe, expect, it, vi } from 'vitest';

import { pgConnectionConfig, pgSslOptions, warnIfUnverified } from '@/lib/pg-ssl';

describe('Postgres TLS options', () => {
	it('verifies the server certificate of a remote database', () => {
		expect(pgSslOptions('postgresql://u:p@ep-x.us-east-2.aws.neon.tech/db?sslmode=require', {})).toEqual({ rejectUnauthorized: true });
	});

	it('trusts a private CA from DATABASE_CA_CERT', () => {
		const ca = '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----';
		expect(pgSslOptions('postgresql://u:p@10.1.2.3/db', { DATABASE_CA_CERT: ca })).toEqual({ rejectUnauthorized: true, ca });
	});

	it('skips verification only when the URL says sslmode=no-verify', () => {
		expect(pgSslOptions('postgresql://u:p@db.example.com/db?sslmode=no-verify', {})).toEqual({ rejectUnauthorized: false });
	});

	it('uses no TLS for local and unix-socket databases', () => {
		expect(pgSslOptions('postgresql://u:p@localhost:5432/db', {})).toBeUndefined();
		expect(pgSslOptions('postgresql://u:p@127.0.0.1/db', {})).toBeUndefined();
		expect(pgSslOptions('postgresql://localhost/db', {})).toBeUndefined();
		expect(pgSslOptions('postgresql://u:p@db.example.com/db?sslmode=disable', {})).toBeUndefined();
		expect(pgSslOptions('postgresql://u:p@/db?host=/cloudsql/proj:region:inst', {})).toBeUndefined();
	});

	it('does not treat a remote host that merely contains "localhost" as local', () => {
		expect(pgSslOptions('postgresql://u:p@localhost.attacker.example/db', {})).toEqual({ rejectUnauthorized: true });
	});
});

describe('Postgres connection config', () => {
	// pg lets sslmode in the URL replace the ssl option, which drops DATABASE_CA_CERT and will stop
	// verifying once pg gives `require` its libpq meaning. The URL handed to pg carries no sslmode.
	it('strips sslmode so the TLS policy is the only one pg applies', () => {
		const ca = '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----';
		expect(pgConnectionConfig('postgresql://u:p@db.example.com/db?sslmode=require', { DATABASE_CA_CERT: ca })).toEqual({
			connectionString: 'postgresql://u:p@db.example.com/db',
			ssl: { rejectUnauthorized: true, ca },
		});
	});

	it('keeps the other query parameters', () => {
		expect(pgConnectionConfig('postgresql://u:p@h.example.com/db?application_name=pp&sslmode=require&connect_timeout=5', {}).connectionString).toBe(
			'postgresql://u:p@h.example.com/db?application_name=pp&connect_timeout=5',
		);
	});

	it('honours an explicit no-verify after stripping it from the URL', () => {
		expect(pgConnectionConfig('postgresql://u:p@h.example.com/db?sslmode=no-verify', {})).toEqual({
			connectionString: 'postgresql://u:p@h.example.com/db',
			ssl: { rejectUnauthorized: false },
		});
	});

	it('leaves a local URL untouched apart from sslmode', () => {
		expect(pgConnectionConfig('postgresql://u:p@localhost:5432/db?sslmode=disable', {})).toEqual({
			connectionString: 'postgresql://u:p@localhost:5432/db',
			ssl: undefined,
		});
	});
});

describe('Postgres no-verify warning', () => {
	it('warns when the URL opted out of verification', () => {
		const warn = vi.fn();
		warnIfUnverified(pgSslOptions('postgresql://u:p@db.example.com/db?sslmode=no-verify', {}), warn);
		expect(warn).toHaveBeenCalledOnce();
		expect(warn.mock.calls[0][0]).toMatch(/NOT being verified/);
	});

	it('stays quiet for a verified or a local connection', () => {
		const warn = vi.fn();
		warnIfUnverified(pgSslOptions('postgresql://u:p@db.example.com/db', {}), warn);
		warnIfUnverified(pgSslOptions('postgresql://u:p@localhost/db', {}), warn);
		expect(warn).not.toHaveBeenCalled();
	});
});
