import { Button } from '@atoms/Button/Button'

import { PageMessage } from '@components/PageMessage/PageMessage'

import { notFoundText } from './NotFoundView.consts'

export const NotFoundView = () => (
  <PageMessage
    action={<Button href="/dashboard">{notFoundText.action}</Button>}
    description={notFoundText.description}
    title={notFoundText.title}
  />
)
