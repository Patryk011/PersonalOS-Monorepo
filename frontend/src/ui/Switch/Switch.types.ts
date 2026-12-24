import type { InputHTMLAttributes } from 'react'

export interface ISwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'role' | 'type'> {
  checked: boolean
  id: string
}
