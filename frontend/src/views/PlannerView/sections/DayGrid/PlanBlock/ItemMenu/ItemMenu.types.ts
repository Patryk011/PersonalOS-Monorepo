import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

import type { TIconName } from '@ui/Icon/Icon.types'

import type { THandleItemAction, TItemAction } from '../../../../PlannerView.types'

export interface IItemMenuProps {
  id: string
  isToday: boolean
  item: TPlanItem
  onAction: THandleItemAction
}

export interface IItemMenuAction {
  action: TItemAction
  icon: TIconName
  label: string
  note?: string
}
