import type { ReactNode } from 'react'

import type { INewPlanItems } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export interface IWrittenEntry {
  end?: number
  start?: number
  title: string
}

export interface IDayWriterProps {
  children?: ReactNode
  defaultStart: string
  onAdd: (plan: INewPlanItems) => Promise<unknown>
  title?: string
}
