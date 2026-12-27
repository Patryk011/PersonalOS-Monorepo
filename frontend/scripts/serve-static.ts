import { createReadStream } from 'node:fs'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import { resolveStaticFile } from './resolveStaticFile.ts'

const root = fileURLToPath(new URL('../out', import.meta.url))
const { values } = parseArgs({ options: { port: { default: '3000', type: 'string' } } })

const contentTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff2': 'font/woff2',
}

const toPathname = (url: string) => {
  try {
    return decodeURIComponent(new URL(url, 'http://localhost').pathname)
  } catch {
    return null
  }
}

createServer((request, response) => {
  const pathname = toPathname(request.url ?? '/')
  const file = pathname === null || pathname.includes('\0') ? null : resolveStaticFile(root, pathname)
  const served = file ?? resolveStaticFile(root, '/404')
  if (!served) {
    response.writeHead(404).end('Run "pnpm build" first.')
    return
  }
  response.writeHead(file ? 200 : 404, {
    'content-type': contentTypes[extname(served)] ?? 'application/octet-stream',
  })
  createReadStream(served).pipe(response)
}).listen(Number(values.port), '127.0.0.1', () => {
  console.log(`http://localhost:${values.port}`)
})
