import { toMinutes } from '@utils/toMinutes/toMinutes'

import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

import { columnGapPercent, dropStepMinutes, hourRem, shortestBlockMinutes, usualHours } from './DayGrid.consts'
import type { IPlacedItem } from './DayGrid.types'

export const toRem = (minutes: number) => `${(minutes / 60) * hourRem}rem`

export const toHourText = (hour: number) => `${String(hour).padStart(2, '0')}:00`

export const placeItems = (items: ReadonlyArray<TPlanItem>): ReadonlyArray<IPlacedItem> => {
  const groups: Array<Array<IPlacedItem>> = []

  for (const item of items) {
    const startMinute = toMinutes(item.startTime)
    const endMinute = Math.min(startMinute + Math.max(item.durationSeconds / 60, shortestBlockMinutes), 24 * 60)
    const takenColumns = (groups.at(-1) ?? [])
      .filter((placed) => placed.endMinute > startMinute)
      .map(({ column }) => column)
    if (takenColumns.length === 0) {
      groups.push([])
    }
    const column = [...takenColumns.keys()].find((index) => !takenColumns.includes(index)) ?? takenColumns.length
    groups.at(-1)?.push({ column, columns: 1, endMinute, item, startMinute })
  }

  return groups.flatMap((group) => {
    const columns = Math.max(...group.map(({ column }) => column)) + 1
    return group.map((placed) => ({ ...placed, columns }))
  })
}

export const findHours = (placedItems: ReadonlyArray<IPlacedItem>) => {
  const first = Math.min(usualHours.first, ...placedItems.map(({ startMinute }) => Math.floor(startMinute / 60)))
  const last = Math.max(usualHours.last, ...placedItems.map(({ endMinute }) => Math.ceil(endMinute / 60)))
  return Array.from({ length: last - first }, (_, index) => first + index)
}

export const toBlockStyle = ({ column, columns, endMinute, startMinute }: IPlacedItem, firstMinute: number) => {
  const width = (100 - columnGapPercent * (columns - 1)) / columns
  return {
    height: `calc(${toRem(endMinute - startMinute)} - 2px)`,
    left: `${column * (width + columnGapPercent)}%`,
    top: toRem(startMinute - firstMinute),
    width: `${width}%`,
  }
}

export const toDropMinute = (pointerY: number, { height, top }: Pick<DOMRect, 'height' | 'top'>, hourCount: number) => {
  const steps = (hourCount * 60) / dropStepMinutes
  const step = Math.floor(((pointerY - top) / height) * steps)
  return Math.min(Math.max(step, 0), steps - 1) * dropStepMinutes
}
