import { dropStepMinutes } from './DayGrid.consts'

export const toDropMinute = (pointerY: number, { height, top }: Pick<DOMRect, 'height' | 'top'>, hourCount: number) => {
  const steps = (hourCount * 60) / dropStepMinutes
  const step = Math.floor(((pointerY - top) / height) * steps)
  return Math.min(Math.max(step, 0), steps - 1) * dropStepMinutes
}
