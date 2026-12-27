import { MeditationDashboardView } from '@views/MeditationDashboardView/MeditationDashboardView'

import { meditationDashboardMetadata } from '../../layout.consts'

export const metadata = meditationDashboardMetadata

export default function MeditationPage() {
  return <MeditationDashboardView />
}
