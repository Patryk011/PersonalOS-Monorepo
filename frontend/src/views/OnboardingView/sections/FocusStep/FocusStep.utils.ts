import { longestFocusDay, mostSessions } from './FocusStep.consts'

export const toSessionOptions = (focusWorkSeconds: number) =>
  Array.from({ length: Math.min(mostSessions, Math.floor(longestFocusDay / focusWorkSeconds)) }, (_, index) => ({
    label: String(index + 1),
    value: index + 1,
  }))
