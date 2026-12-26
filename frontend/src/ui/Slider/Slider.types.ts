import type { InputHTMLAttributes } from 'react'

export interface ISliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string
  label: string
}
