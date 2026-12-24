import { existsSync, readdirSync, rmdirSync } from 'node:fs'
import { join } from 'node:path'

const removeEmptyFolders = (folder: string) => {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name)
    if (entry.isDirectory() && readdirSync(path).length === 0) {
      rmdirSync(path)
    }
  }
}

export default function globalTeardown() {
  for (const browser of ['chromium', 'firefox', 'webkit']) {
    const folder = join('test-results', browser)
    if (existsSync(folder)) {
      removeEmptyFolders(folder)
    }
  }
}
