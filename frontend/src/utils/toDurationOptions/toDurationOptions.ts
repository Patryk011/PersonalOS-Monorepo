import { formatDuration } from '../formatDuration/formatDuration'

export const toDurationOptions = (minutes: ReadonlyArray<number>, currentSeconds: number) =>
  [...new Set([...minutes.map((value) => value * 60), currentSeconds])]
    .toSorted((first, second) => first - second)
    .map((value) => ({ label: formatDuration(value), value }))
