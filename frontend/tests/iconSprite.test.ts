import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('the sprite holds exactly the icons that Icon accepts', () => {
  const symbols = [...read('../src/assets/icons/sprite.svg').matchAll(/<symbol id="([^"]+)"/g)].map(([, id]) => id)
  const names = [
    ...(read('../src/components/atoms/Icon/Icon.types.ts').match(/TIconName =([^\n]*\n)+?\n/)?.[0] ?? '').matchAll(
      /'([^']+)'/g,
    ),
  ].map(([, name]) => name)

  expect(symbols.length).toBeGreaterThan(0)
  expect(names.toSorted()).toEqual(symbols.toSorted())
})
