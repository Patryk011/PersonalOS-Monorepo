import type { ReactNode } from 'react'

import type { TNewPlanItem } from '@hooks/usePlanner/usePlanner.types'

export type TWrittenItem = Omit<TNewPlanItem, 'date'>

export interface IWrittenEntry {
  end?: number
  start?: number
  title: string
}

export interface IDayWriterProps {
  children?: ReactNode
  defaultStart: string
  onAdd: (items: ReadonlyArray<TWrittenItem>, onSaved: (left: ReadonlyArray<TWrittenItem>) => void) => Promise<void>
  title?: string
}
