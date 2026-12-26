export type TNoise = 'noise' | 'rain' | 'wind'

export interface INoiseLayer {
  density: number
  filters: ReadonlyArray<{ frequency: number; Q?: number; type: BiquadFilterType }>
  level: number
  sway?: { depth: number; frequencies: ReadonlyArray<number> }
}
