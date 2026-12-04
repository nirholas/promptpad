import { describe, expect, it } from 'vitest';

import { pgSslOptions } from '@/lib/pg-ssl';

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
