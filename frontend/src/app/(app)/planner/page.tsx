import { Suspense } from 'react'

import { PlannerView } from '@views/PlannerView/PlannerView'

import { plannerMetadata } from '../../layout.consts'

export const metadata = plannerMetadata

export default function PlannerPage() {
  return (
    <Suspense>
      <PlannerView />
    </Suspense>
  )
}
