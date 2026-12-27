import { MeditationSessionView } from '@views/MeditationSessionView/MeditationSessionView'

import { meditationSessionMetadata } from '../../../layout.consts'

export const metadata = meditationSessionMetadata

export default function MeditationSessionPage() {
  return <MeditationSessionView />
}
