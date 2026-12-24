import type { ReactNode } from 'react'

export interface IDialogMessages {
  messages?: {
    close?: string
  }
}

export interface IDialogProps extends IDialogMessages {
  children: ReactNode
  id: string
  isOpen: boolean
  onClose: () => void
  title: string
}
