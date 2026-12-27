import { toHour } from '@utils/toHour/toHour'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { AgendaRow } from '@molecules/AgendaRow/AgendaRow'
import { Section } from '@molecules/Section/Section'

import { recentSessionsText } from './RecentSessions.consts'
import type { IRecentSessionsProps } from './RecentSessions.types'
import { toRecentDetail } from './RecentSessions.utils'

export const RecentSessions = ({ progress: { recent, today } }: IRecentSessionsProps) => {
  const { settings } = useSettings()

  return (
    <Section
      aside={
        <Button href="/focus/sessions" isSmall variant="secondary">
          {recentSessionsText.all}
        </Button>
      }
      id="recent-sessions"
      title={recentSessionsText.title}
    >
      {recent.length === 0 && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {recentSessionsText.empty}
        </Typography>
      )}
      <ul>
        {recent.map((session) => (
          <AgendaRow
            detail={toRecentDetail(session, today)}
            key={session.id}
            kind={session.status === 'RUNNING' || session.status === 'PAUSED' ? 'planned' : 'actual'}
            time={toHour(session.startsAt, settings?.timezone)}
            title={session.title ?? recentSessionsText.noTask}
            tone="focus"
          />
        ))}
      </ul>
    </Section>
  )
}
