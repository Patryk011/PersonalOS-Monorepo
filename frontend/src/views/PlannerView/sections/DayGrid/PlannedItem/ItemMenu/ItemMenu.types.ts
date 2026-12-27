import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

import type { IMenuAction } from '@components/ActionMenu/ActionMenu.types'

import type { THandleItemAction, TItemAction } from '../../../../PlannerView.types'

export interface IItemMenuProps {
  id: string
  isToday: boolean
  item: TPlanItem
  onAction: THandleItemAction
}

export interface IItemMenuAction extends IMenuAction {
  id: TItemAction
}
