import type { TPlanItem, TTask } from '@hooks/usePlanner/usePlanner.types'

export type TItemAction = 'delete' | 'duration' | 'edit' | 'move' | 'skip'

export type THandleItemAction = (action: TItemAction, item: TPlanItem) => void

export type TItemEditor =
  { item: TPlanItem; kind: 'duration' | 'edit' | 'move' } | { kind: 'add'; startTime?: string; task?: TTask }
