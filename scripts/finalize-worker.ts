import { access, rm } from 'node:fs/promises'

// The adapter redirects Wrangler to its generated config. The checked-in configs
// own the landing host gate and the waitlist bindings in every environment.
await rm('.wrangler/deploy/config.json', { force: true })
await access('.svelte-kit/cloudflare/worker/index.js')
await access('.svelte-kit/cloudflare/client/.assetsignore')
