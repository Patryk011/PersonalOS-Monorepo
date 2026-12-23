import { readFileSync } from 'node:fs'

const pinned = readFileSync(new URL('../.nvmrc', import.meta.url), 'utf8').trim()
const { engines } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  engines: { node: string }
}

if (engines.node !== `${pinned.split('.')[0]}.x`) {
  throw new Error(`.nvmrc pins ${pinned}, but package.json allows ${engines.node}`)
}
if (process.versions.node !== pinned) {
  throw new Error(`Node ${pinned} is required, this is ${process.versions.node}. Run "nvm use".`)
}
