import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import { itemMenuText } from './ItemMenu.consts'
import type { IItemMenuAction } from './ItemMenu.types'

export const toItemSummary = ({ durationSeconds, endTime, startTime }: TPlanItem) =>
  `${startTime}–${endTime}, planned ${formatDuration(durationSeconds)}`

export const toItemActions = (
  { durationSeconds, status }: Pick<TPlanItem, 'durationSeconds' | 'status'>,
  isToday: boolean,
): ReadonlyArray<IItemMenuAction> => {
  const skipText = isToday ? itemMenuText.skipToday : itemMenuText.skipOtherDay
  return [
    { icon: 'calendar-days', id: 'move', label: itemMenuText.move },
    { icon: 'timer', id: 'duration', label: itemMenuText.duration, note: formatDuration(durationSeconds) },
    { icon: 'pencil', id: 'edit', label: itemMenuText.edit },
    status === 'SKIPPED'
      ? { icon: 'undo-2', id: 'skip', label: itemMenuText.undoSkip }
      : { icon: 'skip-forward', id: 'skip', label: skipText },
    { icon: 'trash-2', id: 'delete', label: itemMenuText.delete },
  ]
}
