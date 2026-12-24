import type { IPlacedItem } from '@utils/placeItems/placeItems.types'
import { toGridLength } from '@utils/toGridLength/toGridLength'

import { columnGapPercent } from './PlanBlock.consts'

export const toActualPercent = ({ actualSeconds, durationSeconds }: IPlacedItem['item']) =>
  Math.min(((actualSeconds ?? 0) / durationSeconds) * 100, 100)

export const toBlockStyle = ({ column, columns, endMinute, startMinute }: IPlacedItem, firstMinute: number) => {
  const width = (100 - columnGapPercent * (columns - 1)) / columns
  return {
    height: `calc(${toGridLength(endMinute - startMinute)} - 2px)`,
    left: `${column * (width + columnGapPercent)}%`,
    top: toGridLength(startMinute - firstMinute),
    width: `${width}%`,
  }
}
