import type { CSSProperties } from 'react'

import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

import type { THandleItemAction } from '../../../PlannerView.types'

export interface IPlanBlockProps {
  isToday: boolean
  item: TPlanItem
  onAction: THandleItemAction
  style: CSSProperties
}
