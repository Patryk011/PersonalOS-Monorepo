import type { SelectHTMLAttributes } from 'react'

export interface ISelectOption {
  label: string
  value: number | string
}

export interface ISelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string
  options: ReadonlyArray<ISelectOption>
}
