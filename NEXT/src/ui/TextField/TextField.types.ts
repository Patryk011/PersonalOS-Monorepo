import type { InputHTMLAttributes } from 'react'

export interface ITextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
  hint?: string
  id: string
  label: string
  name: string
  type?: 'email' | 'password' | 'text'
}
