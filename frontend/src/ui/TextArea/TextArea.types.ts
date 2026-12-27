import type { TextareaHTMLAttributes } from 'react'

export interface ITextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
  hint?: string
  id: string
  label: string
  name: string
  size?: 'lg'
}
