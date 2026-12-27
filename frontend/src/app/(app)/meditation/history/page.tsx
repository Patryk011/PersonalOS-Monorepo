import { Suspense } from 'react'

import { MeditationHistoryView } from '@views/MeditationHistoryView/MeditationHistoryView'

import { meditationHistoryMetadata } from '../../../layout.consts'

export const metadata = meditationHistoryMetadata

export default function MeditationHistoryPage() {
  return (
    <Suspense>
      <MeditationHistoryView />
    </Suspense>
  )
}
