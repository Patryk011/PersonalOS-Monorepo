import type { ReactNode } from 'react'

export interface IFact {
  label: string
  note?: string
  value: ReactNode
}

export interface IFactListProps {
  facts: ReadonlyArray<IFact>
}
