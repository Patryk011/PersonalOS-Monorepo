import type { IPlacedItem } from '@utils/placeItems/placeItems.types'

import type { THandleItemAction } from '../../../PlannerView.types'

export interface IPlannedItemProps {
  firstMinute: number
  isToday: boolean
  onAction: THandleItemAction
  placed: IPlacedItem
}
