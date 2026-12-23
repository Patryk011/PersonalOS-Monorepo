import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'

import { resolveStaticFile } from '../scripts/resolveStaticFile'

const parent = mkdtempSync(join(tmpdir(), 'serve-static-'))
const root = join(parent, 'out')
mkdirSync(root)
writeFileSync(join(parent, 'secret.txt'), '')
writeFileSync(join(root, 'index.html'), '')
writeFileSync(join(root, 'dashboard.html'), '')

test('routes resolve to exported HTML files', () => {
  expect(resolveStaticFile(root, '/')).toBe(join(root, 'index.html'))
  expect(resolveStaticFile(root, '/dashboard')).toBe(join(root, 'dashboard.html'))
  expect(resolveStaticFile(root, '/missing')).toBeNull()
})

test('files outside the export are never served', () => {
  expect(resolveStaticFile(root, '/../secret.txt')).toBeNull()
})
