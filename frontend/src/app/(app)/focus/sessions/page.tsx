import { Suspense } from 'react'

import { FocusSessionsView } from '@views/FocusSessionsView/FocusSessionsView'

import { focusSessionsMetadata } from '../../../layout.consts'

export const metadata = focusSessionsMetadata

export default function FocusSessionsPage() {
  return (
    <Suspense>
      <FocusSessionsView />
    </Suspense>
  )
}
