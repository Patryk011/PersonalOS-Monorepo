import type { TSchemas } from '@services/api/api.types'

export const historyWeeks = 12

export const mostRecent = 4

export const noLinkId = ''

export const chosenFirstTypes: ReadonlyArray<TSchemas['PlanItemType']> = ['FOCUS', 'TASK']

export const linkableTypes: ReadonlyArray<TSchemas['PlanItemType']> = [...chosenFirstTypes, 'EVENT']
