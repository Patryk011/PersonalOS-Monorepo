import type { IPlacedItem } from '../placeItems/placeItems.types'
import { usualHours } from './findHours.consts'

export const findHours = (placedItems: ReadonlyArray<IPlacedItem>) => {
  const first = Math.min(usualHours.first, ...placedItems.map(({ startMinute }) => Math.floor(startMinute / 60)))
  const last = Math.max(usualHours.last, ...placedItems.map(({ endMinute }) => Math.ceil(endMinute / 60)))
  return Array.from({ length: last - first }, (_, index) => first + index)
}
