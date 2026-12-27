import type { InputHTMLAttributes } from 'react'

export interface ICheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string
}
