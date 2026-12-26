import type { TSchemas } from '@services/api/api.types'

import { toMinutes } from '../toMinutes/toMinutes'
import type { IPlacedItem } from './placeItems.types'

export const placeItems = (
  items: ReadonlyArray<TSchemas['PlanItemResponse']>,
  shortestMinutes: number,
): ReadonlyArray<IPlacedItem> => {
  const groups: Array<Array<IPlacedItem>> = []

  for (const item of items) {
    const startMinute = toMinutes(item.startTime)
    const endMinute = Math.min(startMinute + Math.max(item.durationSeconds / 60, shortestMinutes), 24 * 60)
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
