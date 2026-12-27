import { formatDuration } from '../formatDuration/formatDuration'

export const formatExactDuration = (seconds: number) =>
  [seconds >= 60 && formatDuration(seconds), seconds % 60 > 0 && `${seconds % 60} s`].filter(Boolean).join(' ') ||
  formatDuration(0)
