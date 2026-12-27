import type { TSchemas } from '@api/api.types'

export const toneByType: Partial<Record<TSchemas['PlanItemType'], 'fitness' | 'focus' | 'meditation'>> = {
  FOCUS: 'focus',
  MEDITATION: 'meditation',
  WORKOUT: 'fitness',
}
