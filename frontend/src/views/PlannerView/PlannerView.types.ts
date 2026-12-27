import type { TPlanItem, TTask } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export type TItemAction = 'delete' | 'duration' | 'edit' | 'move' | 'skip'

export type THandleItemAction = (action: TItemAction, item: TPlanItem) => void

export type TItemEditor = { item: TPlanItem; kind: 'duration' | 'edit' | 'move' } | { kind: 'add'; task?: TTask }
