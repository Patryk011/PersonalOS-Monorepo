import type { INoiseLayer, TNoise } from './useNoise.types'

export const loopSeconds = 8

export const fadeSeconds = 0.2

export const firstVolume = 0.5

export const noiseLayers: Record<TNoise, ReadonlyArray<INoiseLayer>> = {
  noise: [{ density: 1, filters: [{ frequency: 700, type: 'lowpass' }], level: 1 }],
  rain: [
    {
      density: 1,
      filters: [
        { frequency: 500, type: 'highpass' },
        { frequency: 6000, type: 'lowpass' },
      ],
      level: 0.2,
    },
    { density: 0.002, filters: [{ frequency: 2500, Q: 2, type: 'bandpass' }], level: 2 },
  ],
  wind: [
    {
      density: 1,
      filters: [{ frequency: 450, Q: 1.5, type: 'bandpass' }],
      level: 1,
      sway: { depth: 120, frequencies: [0.07, 0.19] },
    },
  ],
}
