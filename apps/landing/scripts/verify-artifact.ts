import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = '.svelte-kit/cloudflare'
const forbiddenClient =
  /(?:waitlist|subscribe|withdrawal|turnstile|D1Database|EMAIL_KEY|localStorage|sessionStorage)/i
// Server chunks include SvelteKit's AsyncLocalStorage and stream subscribers.
const forbiddenWorker =
  /(?:waitlist|\/subscribe|withdrawal|turnstile|D1Database|EMAIL_KEY|\blocalStorage|sessionStorage)/i

const inspect = async (directory: string, client: boolean): Promise<void> => {
  const forbidden = client ? forbiddenClient : forbiddenWorker
  const entries = await readdir(directory, { withFileTypes: true })
  await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) {
        await inspect(path, client)
        return
      }
      if (client && path.endsWith('.js')) {
        throw new Error(`Unexpected client script: ${path}`)
      }
      if (
        (path.endsWith('.js') || path.endsWith('.html')) &&
        forbidden.test(await readFile(path, 'utf8'))
      ) {
        throw new Error(`Collection code in artifact: ${path}`)
      }
    })
  )
}

await inspect(join(root, 'client'), true)
await inspect(join(root, 'worker'), false)
