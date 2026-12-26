import type { TSchemas } from '@services/api/api.types'

import { formatDuration } from '../formatDuration/formatDuration'
import { progressText } from './toProgressText.consts'

export const toProgressText = ({
  actualSeconds,
  durationSeconds,
  status,
}: Pick<TSchemas['PlanItemResponse'], 'actualSeconds' | 'durationSeconds' | 'status'>) => {
  const planned = formatDuration(durationSeconds)
  if (status === 'SKIPPED') {
    return progressText.skipped
  }
  if (status === 'DONE') {
    return actualSeconds === null ? progressText.done : `Actual ${formatDuration(actualSeconds)}`
  }
  return actualSeconds === null ? `Planned ${planned}` : `Actual ${formatDuration(actualSeconds)}, planned ${planned}`
}
