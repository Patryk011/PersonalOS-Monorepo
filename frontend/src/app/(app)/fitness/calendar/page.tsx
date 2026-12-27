import { Suspense } from 'react'

import { TrainingCalendarView } from '@views/TrainingCalendarView/TrainingCalendarView'

import { trainingCalendarMetadata } from '../../../layout.consts'

export const metadata = trainingCalendarMetadata

export default function TrainingCalendarPage() {
  return (
    <Suspense>
      <TrainingCalendarView />
    </Suspense>
  )
}
