import { Suspense } from 'react'

import { WorkoutsView } from '@views/WorkoutsView/WorkoutsView'

import { workoutsMetadata } from '../../../layout.consts'

export const metadata = workoutsMetadata

export default function WorkoutsPage() {
  return (
    <Suspense>
      <WorkoutsView />
    </Suspense>
  )
}
