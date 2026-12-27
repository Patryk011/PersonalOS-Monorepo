import type { IUnsavedToastMessages } from './UnsavedToast.types'

export const unsavedToastMessages: Required<NonNullable<IUnsavedToastMessages['messages']>> = {
  retry: 'Try again',
  unsaved: 'Your change was not saved.',
}
