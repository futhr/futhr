import { mkdir, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { cwd } from 'node:process'
import { cleanBuildOutputDir, readBuildOutput } from '@cloudflare/build-output-utils'

// Stage only the server and public assets. Production entry points, host gates
// and bindings stay in the checked-in Wrangler configs.
const root = cwd()
const { workers } = await readBuildOutput(root)
const { bundleDir, assetsDir, config } = workers.default
if (!(bundleDir && assetsDir) || config.manifest.mainModule !== 'index.js') {
  throw new Error('Expected a Worker bundle with index.js and a separate static asset directory')
}

const destination = '.svelte-kit/cloudflare'
await rm(destination, { force: true, recursive: true })
await mkdir(destination, { recursive: true })
await rename(bundleDir, join(destination, 'worker'))
await rename(assetsDir, join(destination, 'client'))
await cleanBuildOutputDir(root)
