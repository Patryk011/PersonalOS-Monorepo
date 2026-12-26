import type { InputHTMLAttributes } from 'react'

export interface ITextFieldMessages {
  messages?: {
    showPassword?: string
  }
}

export interface ITextFieldProps extends ITextFieldMessages, InputHTMLAttributes<HTMLInputElement> {
  error?: string
  hint?: string
  id: string
  label: string
  name: string
  type?: 'date' | 'email' | 'file' | 'password' | 'text' | 'time'
}
