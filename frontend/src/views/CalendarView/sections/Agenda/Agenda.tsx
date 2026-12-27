import { toneByType } from '@utils/toneByType/toneByType'
import { toProgressText } from '@utils/toProgressText/toProgressText'

import { Typography } from '@atoms/Typography/Typography'

import { AgendaRow } from '@components/AgendaRow/AgendaRow'
import { Section } from '@components/Section/Section'

import { toPaymentKind } from '../../CalendarView.utils'
import { agendaText } from './Agenda.consts'
import type { IAgendaProps } from './Agenda.types'
import { toAgendaTitle, toPaymentTexts } from './Agenda.utils'

import styles from './Agenda.module.scss'

export const Agenda = ({ days }: IAgendaProps) => (
  <div className={styles.agenda}>
    {days.map(({ date, day, isToday, items, payments }) => (
      <Section id={`agenda-${date}`} key={date} title={toAgendaTitle({ day, isToday })}>
        {items.length + payments.length === 0 && (
          <Typography as="p" tone="secondary" variant="bodyMd">
            {agendaText.empty}
          </Typography>
        )}
        <ol>
          {payments.map((payment) => (
            <AgendaRow
              key={payment.id}
              kind={toPaymentKind(payment)}
              time={agendaText.allDay}
              tone="finance"
              {...toPaymentTexts(payment)}
            />
          ))}
          {items.map((item) => (
            <AgendaRow
              detail={toProgressText(item)}
              key={item.id}
              kind={item.status === 'DONE' ? 'actual' : 'planned'}
              time={item.startTime}
              title={item.title}
              tone={toneByType[item.type]}
            />
          ))}
        </ol>
      </Section>
    ))}
  </div>
)
