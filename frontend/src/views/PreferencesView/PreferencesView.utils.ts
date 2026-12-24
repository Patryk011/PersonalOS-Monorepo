import { formatDuration } from '@utils/formatDuration/formatDuration'

export const toDurationOptions = (minutes: ReadonlyArray<number>, currentSeconds: number) =>
  [...new Set([...minutes.map((value) => value * 60), currentSeconds])]
    .toSorted((first, second) => first - second)
    .map((value) => ({ label: formatDuration(value), value }))

export const toTimezoneOptions = (current: string) =>
  [...new Set([...Intl.supportedValuesOf('timeZone'), current])]
    .toSorted()
    .map((value) => ({ label: value.replaceAll('_', ' '), value }))
