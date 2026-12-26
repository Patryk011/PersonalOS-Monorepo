import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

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
    { action: 'move', icon: 'calendar-days', label: itemMenuText.move },
    { action: 'duration', icon: 'timer', label: itemMenuText.duration, note: formatDuration(durationSeconds) },
    { action: 'edit', icon: 'pencil', label: itemMenuText.edit },
    status === 'SKIPPED'
      ? { action: 'skip', icon: 'undo-2', label: itemMenuText.undoSkip }
      : { action: 'skip', icon: 'skip-forward', label: skipText },
    { action: 'delete', icon: 'trash-2', label: itemMenuText.delete },
  ]
}
