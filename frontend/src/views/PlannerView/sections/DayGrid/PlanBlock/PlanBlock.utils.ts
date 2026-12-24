import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

import { planBlockText } from './PlanBlock.consts'

export const toProgressText = ({
  actualSeconds,
  durationSeconds,
  status,
}: Pick<TPlanItem, 'actualSeconds' | 'durationSeconds' | 'status'>) => {
  const planned = formatDuration(durationSeconds)
  if (status === 'SKIPPED') {
    return planBlockText.skipped
  }
  if (status === 'DONE') {
    return actualSeconds === null ? planBlockText.done : `Actual ${formatDuration(actualSeconds)}`
  }
  return actualSeconds === null ? `Planned ${planned}` : `Actual ${formatDuration(actualSeconds)}, planned ${planned}`
}

export const toActualPercent = ({ actualSeconds, durationSeconds }: TPlanItem) =>
  Math.min(((actualSeconds ?? 0) / durationSeconds) * 100, 100)
