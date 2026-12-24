import type { TSchemas } from '@services/api/api.types'

export const noLinkId = ''

export const chosenFirstTypes: ReadonlyArray<TSchemas['PlanItemType']> = ['FOCUS', 'TASK']

export const linkableTypes: ReadonlyArray<TSchemas['PlanItemType']> = [...chosenFirstTypes, 'EVENT']
