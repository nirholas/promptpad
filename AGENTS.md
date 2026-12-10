<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# promptpad: working in this repository

promptpad is a token launchpad and remote MCP connector (Next.js 16 App Router on Cloudflare Workers via OpenNext) for launching tokens on Robinhood Chain and Solana from a prompt. Read [README.md](README.md) first; it documents the economics, the provenance scheme and the deploy steps.

## Commands

- `npm install` then `cp .env.example .env.local`. With no `DATABASE_URL` the app uses embedded PGlite under `.data/`.
- `npm run dev`: site on http://localhost:3000, MCP connector at `/mcp`.
- `npm test`: vitest suites in `tests/` (draft validation, SSRF guard, Postgres TLS policy, pool fees, formatting). `tests/pump-launch.integration.test.ts` simulates launch bundles on Solana mainnet and sends nothing; it needs `PUMP_SIM_PAYER`.
- `npm run typecheck && npm run lint`.
- Contracts: `cd contracts && forge test` (fork tests need `ROBINHOOD_RPC_URL`). Submodules: clone with `--recurse-submodules`.
- `npm run abi` regenerates `src/lib/evm/abi.ts` from the Foundry build.

## Layout

- `src/app/`: pages, API routes (`api/`), the MCP route (`mcp/route.ts`), `llms.txt`, `robots.ts`, `sitemap.ts`, `.well-known/`.
- `src/lib/`: chain reads and transaction builders (`evm/`, `solana/`), drafts and registry (`launches.ts`), provenance (`origin.ts`), config (`config.ts`).
- `contracts/`: `PadToken` and `PadFactory` (Foundry). `packages/mcp/`: stdio bridge. `plugins/promptpad/`: Claude Code plugin.

## Rules

- Never commit secrets. `ATTESTER_PRIVATE_KEY` and `ATTESTER_SOLANA_SECRET` are Worker secrets, not repository files.
- `NEXT_PUBLIC_*` values are inlined at build time. Build with `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_PAD_FACTORY` set, or the bundle points at localhost.
- Anything that signs, pays or deploys on chain is run by the owner. The MCP tools only prepare and validate; keep it that way.
- Fee, supply and graduation terms are contract constants with hard caps. Do not change them in docs without changing the contract or the config they come from.
- Add a failing test before fixing a bug, beside the existing suite in `tests/`.

