import { existsSync, statSync } from 'node:fs'
import { join, normalize, sep } from 'node:path'

const isFile = (path: string) => existsSync(path) && statSync(path).isFile()

export const resolveStaticFile = (root: string, pathname: string) => {
  const path = normalize(join(root, pathname))
  if (path !== normalize(root) && !path.startsWith(normalize(root) + sep)) {
    return null
  }
  return [path, `${path}.html`, join(path, 'index.html')].find(isFile) ?? null
}
