import type { TIconName, TModuleTone } from '@atoms/Icon/Icon.types'

export interface IMenuAction {
  href?: string
  icon: TIconName
  id: string
  label: string
  note?: string
  tone?: TModuleTone
}

export interface IActionMenuMessages {
  messages?: {
    close?: string
  }
}

export interface IActionMenuProps<TAction extends IMenuAction> extends IActionMenuMessages {
  actions: ReadonlyArray<TAction>
  id: string
  onOpen?: () => void
  onSelect: (action: TAction) => void
  summary?: string
  title: string
}
