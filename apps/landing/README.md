# Project landings

Server-rendered, stateless holding pages for WoTEx and Ghostshift Assembly. There
are no forms, browser scripts, cookies, analytics, data bindings, or runtime
secrets. The source and approved marks are separate from the waitlist app.

## Local development

From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm landing:icons
pnpm --filter landing dev
```

Open `http://wotex.localhost:8788/` or `http://ghostshift.localhost:8788/` in Chromium. The bare loopback host returns
404. Stand-ins require the `local` Wrangler environment and are rejected in
production. Use `pnpm --filter landing exec vite dev` for editing with HMR;
release checks must use the built Worker.

## Commands

| Command from the root | Purpose |
| --- | --- |
| `pnpm build:landing` | Build the adapter output and check the artifact boundary |
| `pnpm check:landing` | Generate runtime types and check Svelte/TypeScript |
| `pnpm test:landing` | Unit, component, workerd, and desktop/mobile browser tests |
| `pnpm landing:icons` | Regenerate committed icons and 1200×630 social images |
| `pnpm --filter landing exec wrangler deploy --config wrangler.toml --env="" --dry-run` | Validate the production bundle and config without publishing |

Edit `src/lib/projects.ts` for page content and the standalone SVGs under
`../../src/lib/marks` for marks. The shared Svelte adapters live under
`../../src/lib/components/marks`. Regenerate icons after mark or content changes.

## Build and routing

The adapter reads `cloudflare.config.ts` at build time. The build validates the
Cloudflare output and moves the server and assets into `.svelte-kit/cloudflare/`.
The server entry is `worker/index.js`. Only the sibling `client/` directory
provides static assets. Never deploy the adapter output directly.

`wrangler.toml` deploys `src/worker.ts`, a host gate in front of the generated
adapter. The asset layer runs the Worker first. This protects the host boundary
even when an asset exists: unknown hosts get 404, all `www` requests get 308 to
their HTTPS apex, and only GET/HEAD reach the application. Root icon URLs map
to the resolved project's assets; direct internal paths return branded 404s.

Production binds ASSETS only. HTTP requests upgrade to the HTTPS apex in the
Worker, even without a zone redirect. HSTS is enabled for one year following
verification of the WoTEx HTTPS hostnames; it has no `includeSubDomains` or
preload directive. Cache policy is one hour for pages/metadata, one day for
images, and one year for immutable CSS/fonts. Errors are no-store.

## Release gate

CI deploys the tested landing artifact after all four jobs pass on a push to
`main`; pull requests only run checks. See
[continuous deployment](../../docs/architecture/cloudflare.md#continuous-deployment)
for credentials and release ordering. The landing Worker owns `wotex.io`,
`ghostshift.se`, and their `www` hostnames; Reloved and Recetas use the waitlist Worker. A deploy
claims every route in `wrangler.toml`, so `ghostshift.se` must be an active
Cloudflare zone first. Preserve mail
records and follow
[the landing architecture](../../docs/architecture/project-landings.md) and
[Cloudflare operations](../../docs/architecture/cloudflare.md).

For audit captures, start the built landing Worker on port 24176 and the built
showcase preview on port 24177, then run:

```sh
LANDING_AUDIT_DIR=/Users/roam/Desktop/project-landings-audit-2026-09-08 pnpm --filter landing exec node scripts/audit.ts
```

The audit contains desktop/mobile PNGs and measurements; these are local build
evidence, not proof of DNS or certificate correctness.

Use `node scripts/audit.ts --live` from this package to capture the live
WoTEx landing and showcase. During DNS propagation, add `--authoritative-dns`
to resolve the landing apex through its assigned `brenda.ns.cloudflare.com`
nameserver. This overrides DNS only inside the audit browser, keeps TLS
verification enabled, and records the override in the report. It does not
prove that every recursive DNS cache has expired. Historical three-domain captures
are at
`/Users/roam/Desktop/project-landings-live-audit-recetas-copy-2026-09-08/`.
