import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { IMenuAction } from '@components/ActionMenu/ActionMenu.types'

import type { quickAddMessages } from './QuickAdd.messages'

export interface IQuickAction extends IMenuAction {
  module?: TAppModule
}

export interface IQuickNotice {
  expenseId?: string
  text: string
}

export interface IQuickAddProps {
  messages?: Partial<typeof quickAddMessages>
}
