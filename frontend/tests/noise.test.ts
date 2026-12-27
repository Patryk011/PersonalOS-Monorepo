import { expect, test } from 'vitest'

import { toNoiseSamples } from '@hooks/useNoise/useNoise.utils'

test('noise fills every sample, drops of rain only a few, and none is louder than the limit', () => {
  const noise = toNoiseSamples(20_000, 1)
  const drops = toNoiseSamples(20_000, 0.01).filter((sample) => sample !== 0)

  expect(noise.every((sample) => sample !== 0 && Math.abs(sample) <= 1)).toBe(true)
  expect(drops.length).toBeGreaterThan(100)
  expect(drops.length).toBeLessThan(400)
})
