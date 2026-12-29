# Cloudflare deployment

Checked against the repository and Cloudflare account on 28 October 2026.
The latest release check is below; the September account record is retained
as history.
Configuration in Git records deployment intent; registrar settings, mail DNS,
Access identities, secret values, billing plans, and deployed versions still
need an account-side check before later releases.

## Current configuration

| Deployable | Build command | Artifact | Config | Hosting model |
| --- | --- | --- | --- | --- |
| Showcase and ExkPasswd generator | `pnpm build` | `build/` | `wrangler.toml` | Pages (`pages_build_output_dir`) |
| Domain redirects | bundled by Wrangler | Worker code | `wrangler.redirects.jsonc` | Module Worker, name `bohwalli-redirect` |
| Storybook | `pnpm storybook:build` | `storybook-static/` | `wrangler.storybook.toml` | Workers static assets, name `futhr-ui` |
| Public waitlists | `pnpm build:waitlist` | `apps/waitlist/.svelte-kit/cloudflare/` | `apps/waitlist/wrangler.toml` | SvelteKit Worker, name `waitlist-web` |
| Project landings | `pnpm build:landing` | `apps/landing/.svelte-kit/cloudflare/` | `apps/landing/wrangler.toml` | SvelteKit Worker with a host gate, name `project-landings` |
| List administration | bundled by Wrangler | Worker code | `apps/waitlist/wrangler.admin.toml` | Module Worker, name `waitlist-admin` |

The showcase, its `/exk-passwd/` AtomVM PWA, and Storybook serve static files.
The generator is integrated from `apps/exk-passwd/dist/` during the showcase
build, uses path-specific COOP/COEP and CSP headers, and has no generation
endpoint or server-side state. The waitlist public Worker
renders pages and accepts forms; its asset binding serves hashed files and
brand icons. The admin Worker lists records and resolves withdrawal requests. Neither sends email.

The production waitlist configs bind the EU-jurisdiction `waitlist` D1 database.
The local development environment retains a non-production placeholder ID because
Wrangler uses a local database there. The sixteen declared public Custom Domains
and the Access-protected `lists.futhr.io` admin hostname are attached to the
live Workers. The Storybook config declares `ui.futhr.io` as a Custom Domain.
The landing Worker declares four Custom Domains: the apex and `www` hostnames
for `wotex.io` and `ghostshift.se`.
It collects nothing, binds only static assets, and serves no client JavaScript.
Reloved and Recetas are waitlist brands. See [project-landings.md](project-landings.md).

## Entvue domain removed — 29 December 2026

The `entvue.com` registration lapsed on 5 December and the registrar placed the
domain on `clientHold`, so it no longer resolves. Actions run `52464286581`
published the waitlist and landing Workers, then failed on the Entvue zone's
Worker routes with authentication error `10000`, before the Storybook and Pages
steps. The redirect Worker now covers `bohwalli.se`, `www.bohwalli.se`, and
`www.futhr.io` only. The dated records below describe Entvue as it was then.

## Release verification — 28 October 2026

GitHub Actions run `40471723639`, for commit
`37003b28dd098ddfb4eeddac36699d448d424703`, passed all four check jobs. Its
deployment job published all five Workers, then failed at the Pages project
lookup with Cloudflare authentication error `10000`. The existing CI token
lacked Cloudflare Pages permission. The workflow now checks Pages access before
any migrations or Worker deployments.
After the maintainer saved the missing Pages Edit permission on the existing
token, attempt 2 of that run succeeded, including the complete deployment job.
No GitHub secret value was replaced.

The tested showcase artifact from that run was downloaded, checked with
`scripts/verify-artifact.ts`, and published using the workstation's existing
Pages-authorized Wrangler login. Production Pages deployment
`47aa73f3-23bb-433f-93e1-d920d67b603c` first restored that commit. The successful
CI retry then published all six surfaces, with current production Pages
deployment `99618de5-77e7-4f6d-9ed0-6e37407205f3` serving the same commit.

All 13 repository domain zones are active and delegated to Cloudflare. Live
checks passed for 58 HTTP/HTTPS, canonical, alias, infrastructure, and Pages
hostname requests. The ten canonical public pages and their referenced CSS/JS
assets returned 200; `lists.futhr.io` redirected unauthenticated requests to
Cloudflare Access. No production subscription or withdrawal was created.

Account-side corrections made during this release:

- Enabled Always Use HTTPS and a TLS 1.2 minimum across all 13 zones. Six
  waitlist apexes had previously served their forms over plain HTTP.
- Replaced the Bohwalli and Entvue apex Netlify CNAMEs with proxied originless
  `A 192.0.2.1` records. Their Worker redirects retain path and query.
- Corrected Ghostshift's backup MX target from `mx2.hostinger.com,` to
  `mx2.hostinger.com`, retaining priority 10 and TTL 18000.
- Added `_dmarc.orvane.ai` with `v=DMARC1; p=none` and TTL 3600.
- Enabled the account Bulk Redirect list `futhr_canonical_domain`
  (`bad38b18d4724e788ef6c76c29bc702a`) through ruleset
  `04d7f3c1a19241d1bbd1c890edb4194e`. It returns 301 from `futhr.pages.dev`
  and its deployment subdomains to `https://futhr.io/`, preserving path and query.

Both authoritative nameservers agreed on MX, SPF, DMARC, and DKIM records.
All ten Hostinger mail domains have both MX records, one SPF policy, all three
DNS-only Hostinger DKIM CNAMEs, and monitoring-only DMARC. The connected
Hostinger Mail account exposes only `hello@wotex.io`; this check establishes DNS
configuration, not delivery or signing for every mailbox. No test mail was sent.
After the maintainer completed Google Admin reauthentication, Bohwalli was
confirmed as a verified secondary domain without a DKIM key. A new 2048-bit
Google key was generated, its public value published at
`google._domainkey.bohwalli.se` (TXT, TTL 3600), and signing enabled. Both
authoritative nameservers returned the exact Google key. Google Admin reports
"Authenticating email with DKIM" and marks the DKIM record Complete. No test
email was sent, so a received-message `dkim=pass` result was not verified.

Entvue has Google Workspace MX/SPF/DMARC but no DKIM record. It is absent from
both the DKIM selector and the signed-in account's domain list, which contains
Futhr and Bohwalli. Its intended mail account must be identified before adding a
signing record or changing its mail routing. Do not copy either domain's key.
This is an email follow-up only. Entvue's DKIM status does not gate website
deployment; all six surfaces are deployed and the CI retry is green.
The existing Google MX records were retained: Google's documentation still
supports the legacy `aspmx` values, even though the new Admin setup checker
compares them with its recommended single `smtp.google.com` record. Registrar
DNSSEC changes remain separate.

[Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/),
[minimum TLS version](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/minimum-tls/),
[Bulk Redirect API](https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/create-api/),
[Google DKIM setup](https://knowledge.workspace.google.com/admin/security/set-up-dkim),
[Google MX records](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace)

## Account status recorded on 23 September 2026

| Resource | Latest verified status |
| --- | --- |
| Showcase | Production Pages deployment `62e23a5d` is live; Reloved and Recetas link to their waitlists, and ExkPasswd uses the shared weekday palette |
| Legacy domains | Bohwalli and Entvue apex and `www` hostnames permanently redirect to the equivalent path on `futhr.io` |
| Bohwalli security | Host-only HSTS with a one-year maximum age, a TLS 1.2 minimum, managed `security.txt`, Google Workspace SPF, and monitoring-only DMARC are live and independently verified |
| Futhr and Entvue security | Both zones now have a TLS 1.2 minimum, host-only one-year HSTS with `nosniff`, managed `security.txt`, Google Workspace SPF, and monitoring-only DMARC; old `www` Netlify addresses are replaced with proxied originless records |
| `www.futhr.io` | The redirect Worker returns `301` to the equivalent path and query on `futhr.io`; requests no longer reach the previous Netlify origin |
| Storybook | Updated Worker `futhr-ui` is live on `ui.futhr.io`; noindex is verified, and both `workers.dev` and versioned previews are disabled |
| D1 | Database `waitlist` exists with EU jurisdiction and both committed migrations applied |
| Workers plan | Workers Free remains active. A payment method is now attached for Zero Trust onboarding, but no paid Workers plan or metered add-on was enabled |
| Waitlist Workers | `waitlist-admin` is deployed and `waitlist-web` version `2c393feb-1ba8-4d2c-8f0b-74966c98981d` serves six brands and the Orvane aliases |
| Venture zones | All six waitlist zones, the Orvane alias zone, and WoTEx are active Cloudflare zones |
| Landing Worker | Version `f81debae-d570-4394-9c58-5da44cc8ce27` owns only the WoTEx apex and `www`; live HTTPS returned the stateless page |
| WoTEx and Recetas DNS | Both zones are active and delegated to Cloudflare; the web Worker transfer preserved their mail DNS |
| Recetas disclosure | Cloudflare-managed `security.txt` is live at the well-known path; the waitlist Worker supplies its application-level security headers |
| Reloved data | Read-only production D1 query on 8 September: zero subscriptions and zero withdrawal requests; no rows changed |
| Git deployment | The `futhr` Pages project is Direct Upload; the workflow now includes deployment after all checks pass on a push to `main`. GitHub activation requires the workflow push and the credentials below. |
| Waitlist domains | `lists.futhr.io`; the apex and `www` hostnames for Rivure, Diggymon, Refpath, Orvane, Reloved, and Recetas; plus `orvane.ai` and `www.orvane.ai` are attached Custom Domains |
| Access | Zero Trust Free at `$0/month`; team domain `futhr.cloudflareaccess.com`; `lists.futhr.io` allows only `hi@futhr.io`, inherits independent MFA, and uses HTTP-only, binding, SameSite Strict cookies |
| Orvane alias | `orvane.ai` and `www.orvane.ai` return `308` to `https://orvane.io` with path and query intact; existing Hostinger MX, SPF, and DKIM records are unchanged |

The authenticated Wrangler session can deploy Pages, Workers, and D1, but its
OAuth grant cannot create zones, edit DNS, inspect billing, or administer
Access. The authenticated dashboard was therefore used on 11 September to
activate Zero Trust Free, configure independent MFA, and create the exact-email
Access rule. The connected Cloudflare MCP remains read-only for Access and was
used to verify the resulting application and policy. Wrangler uploaded the
Worker secrets and deployed the two waitlist Workers. Repository visibility was
not changed.

The restored WoTEx mail records are three DNS-only CNAMEs named
`hostingermail-{a,b,c}._domainkey`, pointing to the matching
`hostingermail-{a,b,c}.dkim.mail.hostinger.com` targets (TTL 1800), plus
`_dmarc` TXT `v=DMARC1; p=none` (TTL 3600). They were copied through the
authenticated dashboard with explicit approval after MCP rejected writes,
and verified on both authoritative nameservers. Existing MX/SPF were preserved.

The Bohwalli Security Insights export from 8 September contained 11 rows but
seven distinct conditions: the five SPF rows described one missing apex
record. The zone now publishes Google Workspace SPF
`v=spf1 include:_spf.google.com ~all` and `_dmarc` value
`v=DMARC1; p=none`. Cloudflare serves a managed disclosure file at
`/.well-known/security.txt` with `mailto:hi@futhr.io`, an apex canonical URL,
English as the preferred language, and an 8 August 2027 expiry. The zone's
minimum TLS version is 1.2; host-only HSTS uses a one-year maximum age and
`nosniff`, without preload or `includeSubDomains`. Both apex and `www` return
the header over HTTPS, and HTTP still reaches the Worker through an edge HTTPS
upgrade.

Bot Fight Mode and AI Labyrinth remain disabled deliberately. Bohwalli is a
redirect-only zone with no application or form to protect; the free-plan bot
control applies across the zone and can challenge legitimate automated
clients, while AI Labyrinth would add decoy content to a response surface that
has no content. These are optional configuration suggestions, not unresolved
transport or mail defects.

The stale `www.bohwalli.se` Netlify address was also replaced with proxied
originless `A 192.0.2.1`. The redirect Worker still preserves path and query,
so the change removes the dangling-origin finding without changing the public
response. The apex CNAME remains unchanged.

The follow-up Security Insights exports for Futhr and Entvue duplicated each
missing SPF condition once per Google Workspace MX host. Each zone now has one
apex SPF policy, `v=spf1 include:_spf.google.com ~all`, and one monitoring-only
DMARC policy, `v=DMARC1; p=none`. Their existing MX records were not changed;
Futhr's existing Google DKIM selector was also preserved. Both zones now
require TLS 1.2 and use zone-level host-only HSTS for one year with `nosniff`,
without preload or `includeSubDomains`. Cloudflare-managed disclosure files
use `mailto:hi@futhr.io`, the matching apex canonical URL, English, and an
8 August 2027 expiry.

Recetas already had Hostinger SPF, DKIM, DMARC, and mail routing. Its only
actionable finding was the missing disclosure file, which now uses the same
managed contact, language, and expiry policy with a Recetas canonical URL.
Public checks confirmed the three disclosure files, Futhr and Entvue mail TXT
records, the two TLS 1.2 minimums, HSTS headers, and path/query-preserving
redirects. A full account Security Insights rescan was started after these
checks; stale export rows can remain visible until that scan completes.

Bot Fight Mode remains disabled on Futhr, Entvue, and Recetas. These public,
indexable surfaces have no exposed login or collection form, while the
free-plan switch is zone-wide and can challenge legitimate agents and search
crawlers. AI Labyrinth also remains disabled on all exported zones because it
injects decoy crawler content and is a content-policy choice, not remediation
for a transport, mail, or application defect.

## Authentication

Cloudflare MCP connections are machine-local and repository-scoped in
`.codex/config.toml`, which is ignored by Git. The five servers are `cloudflare`,
`cloudflare-docs`, `cloudflare-bindings`, `cloudflare-builds`, and
`cloudflare-observability`. Do not add them to the global Codex configuration.
Existing MCP authentication stays in Codex's authentication storage, not in
the repository. Codex requires an explicit trust entry for this repository in
the global config, but no global Cloudflare MCP server entries. Open a new
session in this repo and use `/mcp` to check the loaded connections.

Use the pinned Wrangler through `pnpm exec wrangler`, or
`pnpm --filter waitlist exec wrangler` for the waitlist package. Interactive
workstations can use `wrangler login`; automation uses
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in its environment.
Do not put tokens in commands saved to Git or in documentation examples.
[Wrangler authentication](https://developers.cloudflare.com/workers/wrangler/system-environment-variables/)

Local state and secret files are ignored. Waitlist development runs the
`local` environment and reads `apps/waitlist/.dev.vars.local`; copy the
committed `.dev.vars.example` to that name. The example contains local test
values. Production secrets are set separately for each Worker.
[Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)

## Provisioning the waitlists

The package [operating guide](../../apps/waitlist/README.md) lists secrets and
API routes. Provisioning requires these steps:

1. The EU-jurisdiction D1 database has been created, its identifier is set in
   both production waitlist configs, and both committed migrations are applied.
   Check for future pending migrations with `pnpm --filter waitlist exec
   wrangler d1 migrations list waitlist --remote`. EU jurisdiction controls
   database storage location; Worker execution is a separate consideration.
   [D1 location](https://developers.cloudflare.com/d1/configuration/data-location/)
2. Create an Access application for `lists.futhr.io` before attaching that
   hostname. Configure the human identity policy and MFA requirement. Email
   one-time PIN alone does not establish two-factor authentication. Give each
   automation a service token and a Service Auth policy. Set the team domain,
   application audience, and identity-to-brand grants on the admin Worker. Keep
   reviewer identities in `ADMIN_REVIEWER_BRAND_GRANTS`, outside the operator
   map `ADMIN_BRAND_GRANTS`.
   [Access applications](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/),
   [service tokens](https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/)
3. Generate the encryption and digest keys. Set each Worker's required
   secrets, including the admin copy of every encryption key version still
   used by stored rows. The digest key must remain stable; changing it without
   migrating existing digests breaks duplicate detection.
4. Build and run all checks. Inspect the bundles with the dry-run commands
   below. Use a separate database and configuration for a staging deployment;
   no staging environment is committed.
5. Deploy using the production configs only after DNS, Access, secret values,
   and the collection notice are ready. `wrangler deploy` attaches the Custom
   Domains declared in those configs as part of the deployment.

### DNS and mail

Custom Domains require an active Cloudflare zone. The venture domains are
registered at Namecheap and use Hostinger for mail. Export the existing DNS
records before changing nameservers. Compare the Cloudflare import with the
current Hostinger account, including MX, SPF, DKIM, DMARC, and verification
records; account values take precedence over examples in a guide.

Keep mail-related records unproxied. Resolve conflicting web records before
attaching Custom Domains; an existing CNAME on the hostname prevents creation.
Coordinate removal of old web records with cutover to avoid downtime. Follow
the registrar's DNSSEC procedure when changing nameservers, then verify mail
and web resolution after activation.
[Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/),
[Namecheap nameservers](https://www.namecheap.com/support/knowledgebase/article.aspx/767/10/how-to-change-dns-for-a-domain/),
[Hostinger mail records](https://www.hostinger.com/support/8671319-set-up-a-domain-for-hostinger-email-manually/)

The public DNS baseline checked on 7 September 2026 is:

- Every venture has `mx1.hostinger.com` priority 5 and
  `mx2.hostinger.com` priority 10, apex SPF
  `v=spf1 include:_spf.mail.hostinger.com ~all`, and the three
  `hostingermail-{a,b,c}._domainkey` CNAMEs to the matching
  `*.dkim.mail.hostinger.com` targets.
- Rivure, Diggymon, Refpath, and Reloved use `_dmarc` value
  `v=DMARC1; p=none`. Orvane uses
  `v=DMARC1; p=none; rua=mailto:dmarc@orvane.io`.
- Apex verification TXT values are `f232aadb745c3cb21b1c3ddd77dbf34b`
  for Rivure, `973504e814120e5864a5dc380e809398` for Diggymon,
  `a45887666e3ecb5cc9aaf12ba9689435` for Refpath, and
  `8bb2b117678892e2e724be9c3a9a8bd0` for Reloved. Orvane has no
  separate verification TXT record.
- None of the five domains currently publishes a DS record. Still check the
  registrar before cutover because a recently changed record may not appear in
  every resolver cache immediately.
- Bohwalli uses Google Workspace rather than Hostinger. Its five DNS-only MX
  records are unchanged; the apex SPF and monitoring-only DMARC records above
  were added without changing web routing or mail destinations.

### External cutover recorded in September

Items 1 and 2 below were completed on 28 October. The dated release check above
supersedes this historical status.

1. The redirect Worker already handles `www.futhr.io`, `bohwalli.se`,
   `www.bohwalli.se`, `entvue.com`, and `www.entvue.com`.
   All three `www` hostnames now use proxied originless `A 192.0.2.1` records.
   The Bohwalli and Entvue apexes still use legacy proxied Netlify CNAMEs; the
   Worker intercepts them, but replacing either with an originless A record is
   a record-type change that deletes and recreates the existing record. Keep
   all mail records. The existing redirects remain operational and preserve
   path/query.
   [Pages www redirect](https://developers.cloudflare.com/pages/how-to/www-redirect/)
2. `futhr.pages.dev` still serves the default Pages copy. Do not delete the
   Pages project or its apex CNAME: it hosts `futhr.io`. The documented fix is
   a Bulk Redirect from `futhr.pages.dev` to `https://futhr.io`, status 301,
   with query preservation, subpath matching, path-suffix preservation, and
   subdomains enabled. MCP rejected list creation before any object was
   created. This requires Account Filter Lists Edit and Bulk URL Redirects
   Edit; a domain-based rule in Pages `_redirects` is not supported.
   [Pages canonical-domain redirect](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/),
   [Bulk Redirect API](https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/create-api/)
3. All eight application zones are active: the six canonical waitlist zones,
   Orvane's `.ai` alias zone, plus WoTEx. No further
   nameserver change is needed for them. `orvane.ai` is an explicit redirecting
   alias and does not replace `orvane.io` as the canonical waitlist host.
4. DNSSEC is still disabled on the WoTEx, Reloved, and Recetas zones. Enable it only as a
   coordinated task with publishing each assigned DS record at Namecheap and
   verifying the resulting chain. No DNSSEC or registrar changes were made.
   [Cloudflare DNSSEC](https://developers.cloudflare.com/dns/dnssec/)
5. Entvue uses Google Workspace MX records but has no published DKIM selector.
   Generate or retrieve the exact selector and public key in Google Admin,
   publish it as instructed there, then activate and verify signing. Do not
   invent or copy Futhr's selector because DKIM keys are domain-specific.
6. Access is enabled for `lists.futhr.io`. The self-hosted application has one
   exact-email allow rule for `hi@futhr.io`, one Cloudflare identity provider,
   instant authentication, and organization-level independent MFA. There is no
   Everyone rule, reviewer grant, Service Auth policy, or automation identity.
   [Access application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/),
   [independent MFA](https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/independent-mfa/)
7. The Access team domain and audience are set on the admin Worker. Matching
   production encryption and digest keys are stored in the maintainer's macOS
   Keychain and uploaded as Worker secrets. `ADMIN_BRAND_GRANTS` grants
   `hi@futhr.io` access to Rivure, Diggymon, Refpath, and Orvane explicitly; no
   wildcard or reviewer grant is configured.
8. `waitlist-admin` was deployed first and its unauthenticated redirect to
   Access was verified before `waitlist-web` was deployed. The public deployment
   serves the apex and `www` hostnames for Rivure, Diggymon, Refpath, and Orvane,
   and redirects both Orvane `.ai` aliases to `orvane.io`. Every apex page and
   path-preserving canonical and alias redirect was verified live. No test
   subscriber was inserted into production. Recheck DNS, secrets, the monitored
   mailbox, and retention operations before later releases.
9. Cloudflare prepends managed robots rules on the landing zones. Recetas now
   has approved descriptive copy and uses the same indexed policy as WoTEx and
   Reloved, so its application `Allow: /` agrees with the managed directive.
   Keep the HTML metadata, response headers, sitemap, and final robots response
   aligned when changing any project's indexing policy.

## Cost boundary

The waitlists must use the Workers Free account plan and D1 Free for the intended
absence of usage overages. Confirm this in the account before deployment: the
Workers plan is separate from the zone's Free/Pro/Business plan. Do not enable
Workers Paid, paid AI, an email delivery API, or extra backup services as part of
this deployment. An account upgrade changes this boundary for the resources it
covers and needs a new cost review.
[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)

Under the current Free-plan documentation, Workers returns an error after its
daily request allowance and D1 stops queries after its daily database quotas.
Use fail-closed routing where applicable. This can cause temporary unavailability;
it does not guarantee service during abuse. Per-client throttling and the
1,000-request inbox ceiling limit work but do not cap a bill on a Paid plan.
There is no automatic upgrade or paid fallback configured by this application.
[Workers limits](https://developers.cloudflare.com/workers/platform/limits/),
[D1 quota behaviour](https://developers.cloudflare.com/d1/reference/faq/)

The withdrawal action sends no email and invokes no AI. Optional AI review is
an operator-initiated API read, limited to 50 metadata records per page. An
external model can charge for that review; no model credentials or calls are
configured here. Existing registrar and mailbox charges are outside this
Workers/D1 usage boundary.

## Build and deploy commands

Run from the repository root. These commands publish changes:

```sh
pnpm build
pnpm exec wrangler pages deploy build --project-name futhr

pnpm redirects:deploy
pnpm storybook:deploy

pnpm build:waitlist
pnpm --filter waitlist exec wrangler deploy --config wrangler.toml --env=""
pnpm --filter waitlist exec wrangler deploy --config wrangler.admin.toml

pnpm build:landing
pnpm --filter landing exec wrangler deploy --config wrangler.toml --env=""
```

The site uses the Pages command while `wrangler.toml` contains
`pages_build_output_dir`. Verify the Pages project name in the account before
publishing. Do not use the proposed Workers migration command with that config.

These commands only bundle and validate the Worker deployment packages:

```sh
pnpm exec wrangler deploy --config wrangler.redirects.jsonc --dry-run
pnpm exec wrangler deploy --config wrangler.storybook.toml --dry-run
pnpm --filter waitlist exec wrangler deploy --config wrangler.toml --env="" --dry-run
pnpm --filter waitlist exec wrangler deploy --config wrangler.admin.toml --dry-run
pnpm --filter landing exec wrangler deploy --config wrangler.toml --env="" --dry-run
```

CI runs tests and these five dry runs on pull requests and pushes to `main`.
Successful pushes also publish through the deployment job described below.

Local verification on 8 September passed `pnpm test:all` under Node 24.20.0
(one intentional mobile skip). The affected root unit, landing, and waitlist
suites passed again after redirect and header hardening. All five Worker dry
runs passed. The final landing bundle is 382.72 KiB, with ASSETS only.
Separate [live audit evidence](project-landings.md#live-release-audit--8-september-2026)
records the deployed pages, TLS, desktop/mobile geometry, and the authoritative
DNS override needed while local resolver caches retained old answers.

Deployed versions on 8 September:

| Surface | Deployment/version |
| --- | --- |
| Project landings | `b65a6b0a-0b07-4551-b7b6-5ea27b4feeb1` |
| Legacy redirects | `d244ec01-2bc3-4ac1-b832-1f370bbd48e8` |
| Storybook | `4f2c31a5-6508-4cd0-8780-cff2125e07d6` |
| Showcase Pages | `2515bacf` production deployment |

The redirect fix keeps paths beginning `//` on `futhr.io` instead of treating
them as a new hostname. Both default Worker domains and versioned preview
URLs are disabled for the three deployed Workers and were checked via API.

The existing `futhr` Pages project uses Direct Upload and Cloudflare does not
allow converting a Direct Upload project to Git integration. The GitHub Actions
deployment job uses the Pages deploy command above. Keep Cloudflare-side Git
builds disabled for these resources so that they cannot publish independently
of the repository checks. Do not repeat the generic Workers import that failed
at the workspace root.
[Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/),
[Pages with GitHub Actions](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)

## Continuous deployment

`.github/workflows/ci.yml` publishes only for a push to `refs/heads/main`, after
`verify`, `exk-passwd`, `waitlist`, and `landing` all succeed. Pull requests never
enter the deployment job. Production runs share a concurrency group and do not
cancel a run already publishing; pending pushes can be superseded by newer pushes.

The check jobs archive the built showcase, Storybook, landing, and public waitlist
outputs after their tests and dry runs. The deployment job downloads artifacts
from that same run and restores them without rebuilding. The Worker archives
include the complete generated `.svelte-kit` directory. Each adapter reads
`cloudflare.config.ts` at build time. The shared `scripts/finalize-worker.ts`
validates the Cloudflare build output and moves only the bundle and assets into
`.svelte-kit/cloudflare/worker/` and `.svelte-kit/cloudflare/client/`. The
generated deployment config stays out of the archive. Both the dry runs and
production deploys select the checked-in Wrangler configs explicitly.
The showcase archive includes its generated TypeScript config for bundling the
redirect Worker. Artifact retention is three
days; after expiry, rerun all jobs to recreate the artifacts.

Publishing stops at the first failure, in this order:

1. Apply pending migrations to the production EU `waitlist` D1 database.
2. Deploy `waitlist-admin`, then `waitlist-web`.
3. Deploy `project-landings` with `apps/landing/wrangler.toml`, retaining its host gate.
4. Deploy `bohwalli-redirect`, then `futhr-ui`.
5. Publish the showcase and integrated ExkPasswd PWA to the `futhr` Pages project
   on branch `main`, labelled with the workflow commit SHA.

This ordering publishes linked destinations before the showcase. Releases are
not atomic across Cloudflare resources. A failed later command leaves earlier
successful deployments live. Review committed migrations for compatibility with
the currently deployed Workers; rerunning a failed deployment skips already
applied migrations. Worker application secrets remain in Cloudflare and are not
copied into Actions or artifacts. Extension-store publishing remains separate.

Set these repository Actions secrets before pushing the workflow:

| Secret | Value |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | `7736979d2e616c63a5e99b54c0287268` |
| `CLOUDFLARE_API_TOKEN` | A CI API token scoped to this account and the configured route zones |

Before the first full automated release, ensure `conjunct.se` is an active
Cloudflare zone, preserve its mail records, complete DNS delegation, and include
the zone in the CI token's route permissions. The declared public waitlist routes
require it; local tests and dry runs do not check zone provisioning.

The token needs Account permissions for Cloudflare Pages Edit, Workers Scripts
Edit, D1 Edit, and Account Settings Read, plus Zone permissions for Workers Routes
Edit and Zone Read on the configured domains. It does not need DNS Edit, Access
administration, billing, or application encryption keys. Use Cloudflare's
Edit Cloudflare Workers token template as a starting point, remove permissions
for unused services, and add Pages and D1. See
[Workers CI authentication](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)
and [Pages CI authentication](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).

The deployment job fails with an explicit setup error if either secret is
missing. A Pages project-list check also runs before production writes to catch
missing Pages access early. A successful read check does not prove write access;
the CI token must have Pages Edit.
The workstation's interactive Wrangler OAuth login is not a CI
credential. If a Chrome Web Store listing is configured, set the repository
variable `VITE_EXK_PASSWD_CHROMIUM_STORE_URL`; both the readiness check and the
tested showcase build use that value.

## Response headers

`static/_headers` covers the showcase. It sets content-type protection,
referrer policy, frame policy, permissions policy, and asset caching. The file
does not set CSP or HSTS; Futhr's HSTS and `nosniff` are now also enforced at
the zone edge. Storybook has its own `_headers` and `robots.txt` excluding it
from indexing.

For the waitlists, `kit.csp` generates the HTML nonce policy.
`src/hooks.server.ts` applies headers to rendered pages, documents, icons,
redirects, and errors. `apps/waitlist/_headers` applies at the static asset
layer; its icon rule uses one named placeholder and one wildcard. The adapter
adds immutable caching for `/_app/immutable/*`.
[Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/),
[SvelteKit headers](https://svelte.dev/docs/kit/adapter-cloudflare#Headers-and-redirects)

Keep HTML fresh across releases. Icons are cached for one day; hashed assets
for one year. The admin API sends `no-store`. Waitlist HTTPS responses include
host-only HSTS, without `includeSubDomains` or preload. This avoids making
transport promises for unrelated or mail subdomains. Invocation logs are
disabled, query strings are redacted, and logs/traces are sampled at one percent.

For landings, the outer Worker applies the same closed CSP to HTML, metadata,
redirects, errors, icons, and hashed assets. There are no client scripts or
inline styles. HTML and metadata cache for one hour; icons and social images
for one day; hashed CSS and fonts for one year. Host-only HSTS is enabled after
verification of all six HTTPS hostnames. The Worker upgrades HTTP even without
a zone redirect. No preload or `includeSubDomains` is configured. Invocation logging is disabled; Worker
observability and traces are sampled at one percent.
The SvelteKit hook bypasses the adapter's internal Cache API with `no-store`;
the outer gate alone sets the public page cache policy, avoiding stale HTML
after a build changes the stylesheet hash. The static upload reads only
`.svelte-kit/cloudflare/client/`.

The Bohwalli redirects and the Futhr showcase receive zone-level host-only HSTS
and `nosniff` at the edge. The one-year HSTS maximum applies to
each requested hostname; `includeSubDomains` and preload remain excluded until
every hostname on each registrable domain has been inventoried.

Cloudflare adds Network Error Logging (`NEL`/`Report-To`) headers at the edge.
These are separate from application analytics: no analytics script, cookie,
or third-party page request was observed in the landing audit. This release
does not claim that provider-level diagnostic reporting is disabled.

A future showcase CSP must account for the weekday script, hydration scripts,
JSON-LD, the inlined stylesheet, and animation styles. Derive hashes from the
actual build and test the enforced policy in a browser. A hash for only the
weekday script is insufficient.

## Optional Pages-to-Workers migration

This migration is not implemented. Use Cloudflare's
[migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)
and plan a domain cutover before changing the live Pages project.

The proposed Worker config uses `assets.directory = "./build"` and
`assets.not_found_handling = "404-page"` instead of `pages_build_output_dir`.
Test the built 404 page, agent documents, caching, and offline behavior on a
separate hostname first. Attach `futhr.io` only when the old domain binding can
be released. Keep the Pages project available for rollback until the new
hosting path has been verified.

## Release checks

Verify actual URLs after deployment:

- The showcase returns its page, metadata, and generated agent documents.
  An unknown path returns 404. Test a hashed asset URL extracted from the HTML,
  rather than requesting the asset directory itself.
- Storybook returns `X-Robots-Tag: noindex, nofollow` and its disallowing robots
  file. Check its configured custom domain and preview URL behavior.
- Each waitlist venture serves its own page, manifest, icons, privacy notice, and withdrawal form.
  `www` redirects to the matching apex with path and query intact.
- Each landing apex renders its own script-free page, robots policy, sitemap,
  manifest, icons, and social image. Every `www` path redirects to the HTTPS
  apex; unknown hosts fail closed even for static assets. Confirm mail after
  the WoTEx and Recetas nameserver cutovers. Deploy the landing Worker before
  enabling the reduced waitlist Worker.
- Native and enhanced form submissions show the same result. Invalid input
  returns 400, a foreign origin 403, and an exhausted rate limit 429.
- Access challenges an unauthenticated admin request. A valid identity can
  access only its granted brands. A reviewer can read inbox metadata but cannot
  read addresses, delete subscriptions, or resolve requests. Test operator
  resolution, repeat requests, and a failure of the audit insert.

Complete the [privacy operating procedure](../legal/waitlist-operations.md)
setup and run its receipt-to-resolution test before opening collection.

Dry runs cannot verify DNS, Access policies, secret values, or production D1.
Monitor actual request and database usage against the account's limits; this
repository does not establish that a given traffic level fits the free plan.
