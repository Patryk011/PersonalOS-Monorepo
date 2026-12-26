import type { IChoice } from '@components/Choices/Choices.types'

import type { TNoiseChoice } from './BackgroundNoise.types'

export const backgroundNoiseText = {
  hint: 'Plays and pauses with the timer. Your browser makes the sound, nothing is downloaded.',
  title: 'Background noise',
  volume: 'Noise volume',
}

export const noiseOptions: ReadonlyArray<IChoice<TNoiseChoice>> = [
  { label: 'None', value: 'none' },
  { label: 'Soft noise', value: 'noise' },
  { label: 'Rain', value: 'rain' },
  { label: 'Wind', value: 'wind' },
]
