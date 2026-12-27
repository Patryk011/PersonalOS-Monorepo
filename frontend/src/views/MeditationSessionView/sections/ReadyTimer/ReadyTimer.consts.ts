import type { TTimeOfDay } from '@hooks/useMeditation/useMeditation.types'

import type { IChoice } from '@components/Choices/Choices.types'

export const readyTimerText = {
  start: 'Start session',
  timeOfDay: 'Time of day',
  title: 'Meditation timer',
}

export const timeOptions: ReadonlyArray<IChoice<TTimeOfDay>> = [
  { label: 'Morning', value: 'MORNING' },
  { label: 'Evening', value: 'EVENING' },
]
