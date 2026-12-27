import { formatDuration } from '@utils/formatDuration/formatDuration'

export const dayFitText = {
  left: 'left',
  noPeak: 'The focus time you want to reach on your best days.',
  peak: 'Long-term direction',
  title: 'What is left of the day',
}

export const daySeconds = 86_400

export const sleepSeconds = 28_800

export const noPeakValue = ''

export const peakOptions = [
  { label: 'Not set', value: noPeakValue },
  ...Array.from({ length: 16 }, (_, index) => ({
    label: formatDuration((index + 1) * 3600),
    value: (index + 1) * 3600,
  })),
]
