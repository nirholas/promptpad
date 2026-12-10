# Security Policy

## Reporting a vulnerability

Please do not open a public issue for a vulnerability.

Use GitHub's private reporting: https://github.com/nirholas/promptpad/security/advisories/new

You will get an acknowledgement within 3 business days and a status update within 10. Fixes ship in the next release with credit to the reporter unless you prefer otherwise.

## Scope

In scope: this repository's code and its documented configuration. Out of scope: third-party services it talks to, and findings that need a compromised machine or a leaked key.

## Supported versions

The latest release (or the default branch when there are no releases) receives fixes.

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. Run it on Node 24 LTS, or Node 22.20 or later. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Database connection | `src/lib/pg-ssl.ts` connects to Postgres with the server certificate verified (`rejectUnauthorized: true`) for every remote host, with an optional private CA in `DATABASE_CA_CERT`. Verification is skipped only when the connection URL says `sslmode=no-verify`, which now logs a warning every time it is used. | The hybrid key exchange is negotiated when the database server supports it. The opt-out is explicit and off by default. |
| Draft ids | `src/lib/launches.ts` makes launch draft ids from 12 bytes of `crypto.randomBytes`. | Safe. 12 characters of 5 random bits each (60 bits), unbiased because 256 is a multiple of 32. |
| Solana keys | `src/lib/solana/pump.ts` generates a fresh Ed25519 mint keypair per launch with `Keypair.generate` (CSPRNG). Users sign launch transactions in their own wallet. `src/lib/origin.ts` loads a platform attester keypair from `ATTESTER_SOLANA_SECRET` (environment only, never in the repository) to sign the launch memo. `Math.random` only picks a Jito tip account from a public list. | Quantum-vulnerable, on the NIST IR 8547 dates for EdDSA. Transaction signatures are verified by Solana validators, so they can only move to a post-quantum scheme through a Solana protocol change; this repository will follow one when it ships. |
| EVM keys and attestations | Users sign in their own wallet (secp256k1 ECDSA). `src/lib/origin.ts` loads a platform attester key from `ATTESTER_PRIVATE_KEY` (environment only) and signs an EIP-712 launch attestation that the factory contract in `contracts/` verifies with `ecrecover`. | Quantum-vulnerable, on the same IR 8547 dates as ECDSA. The attestation is checked on chain by an Ethereum precompile, so a post-quantum co-signature cannot be verified there until Ethereum offers one; the attester key can be rotated in the factory if that day comes. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
