import type { IMeditationDay, TMeditationSession } from '@hooks/useMeditation/useMeditation.types'

export interface ISavedSessionInput {
  session: Pick<TMeditationSession, 'actualSeconds' | 'endedAt' | 'startedAt' | 'timeOfDay'>
  timeZone: string
  today: IMeditationDay['entries']
}

export interface ISavedSessionProps extends ISavedSessionInput {
  onSave: (note: string) => Promise<void>
}
