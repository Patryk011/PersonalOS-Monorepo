import type { TNewDayTemplate } from '@hooks/useDayTemplates/useDayTemplates.types'
import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

export const toTemplateItems = (items: ReadonlyArray<TPlanItem>): TNewDayTemplate['items'] =>
  items
    .filter(({ status }) => status !== 'SKIPPED')
    .map(({ detail, durationSeconds, startTime, title, type }) => ({ detail, durationSeconds, startTime, title, type }))
