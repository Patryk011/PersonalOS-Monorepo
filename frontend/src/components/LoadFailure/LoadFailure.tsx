import { Button } from '@atoms/Button/Button'

import { PageMessage } from '@components/PageMessage/PageMessage'

import { loadFailureMessages } from './LoadFailure.messages'
import type { ILoadFailureProps } from './LoadFailure.types'

export const LoadFailure = ({ messages, onRetry }: ILoadFailureProps) => {
  const { description, retry, title } = { ...loadFailureMessages, ...messages }

  return (
    <div role="alert">
      <PageMessage action={<Button onClick={onRetry}>{retry}</Button>} description={description} title={title} />
    </div>
  )
}
