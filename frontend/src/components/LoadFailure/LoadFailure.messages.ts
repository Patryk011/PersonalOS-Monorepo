import type { ILoadFailureMessages } from './LoadFailure.types'

export const loadFailureMessages: Required<NonNullable<ILoadFailureMessages['messages']>> = {
  description: 'Check your connection and try again.',
  retry: 'Try again',
  title: 'We could not load this page',
}
