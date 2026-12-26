import type { ReactNode } from 'react'

import type { IPlacedItem } from '@utils/placeItems/placeItems.types'

export interface IPlanBlockProps {
  aside?: ReactNode
  children?: ReactNode
  firstMinute: number
  placed: IPlacedItem
}
