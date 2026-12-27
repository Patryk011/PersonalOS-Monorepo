import type { InputHTMLAttributes } from 'react'

export interface IAmountFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  currency: string
  error?: string
  hint?: string
  id: string
  label: string
  name: string
}
